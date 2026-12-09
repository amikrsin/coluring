/**
 * High-performance iterative Scanline Flood-Fill engine for HTML5 Canvas.
 * - Uses typed Int32Array stack (zero recursion stack overflow on 1000x1250 canvases).
 * - Protects crisp black line-art outlines using an immutable ink mask.
 * - Eliminates white anti-aliased halos by expanding 1px cleanly into anti-aliased fringe pixels
 *   adjacent to dark outlines, then re-compositing original crisp line-art luminance.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const intVal = parseInt(full, 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

/**
 * Builds an immutable luminance mask of original dark ink outlines (0 = white paper, 255 = pure black ink)
 * automatically from ANY rendered SVG, PNG, JPG, or PDF coloring page.
 * Protects both bold outlines and fine interior detail lines from flood-fill leaks and brush smudging.
 */
export function buildInkMask(baseImageData: ImageData, lineThreshold = 232): Uint8Array {
  const { data, width, height } = baseImageData;
  const mask = new Uint8Array(width * height);
  const denom = Math.max(1, lineThreshold - 17);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    mask[i] = lum < lineThreshold ? Math.min(255, Math.round(((lineThreshold - lum) / denom) * 255)) : 0;
  }
  return mask;
}

/**
 * Applies original crisp dark ink lines back onto the canvas ImageData
 * using multiply-like blending so filled colors sit seamlessly behind razor-sharp outlines.
 */
export function reapplyInkLines(imageData: ImageData, inkMask: Uint8Array): void {
  const data = imageData.data;
  const len = inkMask.length;
  for (let i = 0; i < len; i++) {
    const ink = inkMask[i];
    if (ink > 10) {
      const idx = i * 4;
      const factor = 1 - ink / 255;
      // Blend toward #111111 (17, 17, 17)
      data[idx] = Math.round(data[idx] * factor + 17 * (1 - factor));
      data[idx + 1] = Math.round(data[idx + 1] * factor + 17 * (1 - factor));
      data[idx + 2] = Math.round(data[idx + 2] * factor + 17 * (1 - factor));
      data[idx + 3] = 255;
    }
  }
}

export interface FloodFillLockOptions {
  /** Block filling open regions that touch the outer canvas edge (page background / white space). */
  lockBackground?: boolean;
  /** Block overwriting regions that are already colored (non-white paper pixels). */
  lockColoredAreas?: boolean;
}

export type FloodFillStatus =
  | 'filled'
  | 'noop'
  | 'locked-background'
  | 'locked-color'
  | 'blocked-outline'
  | 'same-color';

export function scanlineFloodFillWithLocks(
  imageData: ImageData,
  startX: number,
  startY: number,
  fillHex: string,
  tolerance: number,
  inkMask?: Uint8Array | null,
  vectorBarrierMask?: Uint8Array | null,
  options?: FloodFillLockOptions
): FloodFillStatus {
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;

  let sx = Math.floor(startX);
  let sy = Math.floor(startY);
  if (sx < 0 || sx >= width || sy < 0 || sy >= height) return 'noop';

  const isOutlineBarrier = (pIdx: number): boolean =>
    Boolean(
      (inkMask && inkMask[pIdx] > 68) ||
        (vectorBarrierMask && vectorBarrierMask[pIdx] > 68)
    );

  // If the tap landed on an anti-aliased outline edge near a tight/small region (e.g. eye or face),
  // nudge up to 2px to find an adjacent fillable pixel before treating the tap as blocked.
  if (isOutlineBarrier(sy * width + sx)) {
    let found = false;
    for (let r = 1; r <= 2 && !found; r++) {
      for (let dy = -r; dy <= r && !found; dy++) {
        for (let dx = -r; dx <= r && !found; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const nx = sx + dx;
          const ny = sy + dy;
          if (
            nx >= 0 &&
            nx < width &&
            ny >= 0 &&
            ny < height &&
            !isOutlineBarrier(ny * width + nx)
          ) {
            sx = nx;
            sy = ny;
            found = true;
          }
        }
      }
    }
    if (!found) {
      return 'blocked-outline';
    }
  }

  const startPixelIndex = sy * width + sx;
  const startOffset = startPixelIndex * 4;
  const targetR = data[startOffset];
  const targetG = data[startOffset + 1];
  const targetB = data[startOffset + 2];

  // Colour Locking: protect already-colored (non-white paper) areas from accidental overwrite
  if (options?.lockColoredAreas) {
    const minC = Math.min(targetR, targetG, targetB);
    const maxC = Math.max(targetR, targetG, targetB);
    const isUncoloredPaper = minC >= 236 && maxC - minC <= 14;
    if (!isUncoloredPaper) {
      return 'locked-color';
    }
  }

  const { r: fillR, g: fillG, b: fillB } = hexToRgb(fillHex);

  // Skip if already virtually the exact same color
  if (
    Math.abs(targetR - fillR) <= 2 &&
    Math.abs(targetG - fillG) <= 2 &&
    Math.abs(targetB - fillB) <= 2
  ) {
    return 'same-color';
  }

  const maxDiff = Math.max(20, Math.min(180, tolerance));
  const visited = new Uint8Array(width * height);
  const filled = new Uint8Array(width * height);

  const matchesTarget = (pixelIdx: number): boolean => {
    if (visited[pixelIdx]) return false;
    // Barrier stops cleanly at even thin anti-aliased PDF or vector strokes
    if (inkMask && inkMask[pixelIdx] > 64) return false;
    if (vectorBarrierMask && vectorBarrierMask[pixelIdx] > 64) return false;
    const off = pixelIdx * 4;
    const dr = Math.abs(data[off] - targetR);
    const dg = Math.abs(data[off + 1] - targetG);
    const db = Math.abs(data[off + 2] - targetB);
    return dr <= maxDiff && dg <= maxDiff && db <= maxDiff;
  };

  // Iterative scanline stack storing (x, y) pairs.
  // Phase 1 collects the region in `filled` BEFORE mutating `data` so locked-background
  // clicks abort instantly with zero pixels modified.
  const stackX = new Int32Array(width * height);
  const stackY = new Int32Array(width * height);
  let sp = 0;

  stackX[sp] = sx;
  stackY[sp] = sy;
  sp++;

  const lockBg = Boolean(options?.lockBackground);

  while (sp > 0) {
    sp--;
    const x = stackX[sp];
    const y = stackY[sp];
    const rowStart = y * width;

    let left = x;
    while (left >= 0 && matchesTarget(rowStart + left)) {
      left--;
    }
    left++;

    let right = x;
    while (right < width && matchesTarget(rowStart + right)) {
      right++;
    }
    right--;

    if (left > right) continue;

    // Background Lock: any open region touching the canvas border is the outer page background
    if (lockBg && (left === 0 || right === width - 1 || y === 0 || y === height - 1)) {
      return 'locked-background';
    }

    let spanAbove = false;
    let spanBelow = false;

    for (let cx = left; cx <= right; cx++) {
      const pIdx = rowStart + cx;
      visited[pIdx] = 1;
      filled[pIdx] = 1;

      if (y > 0) {
        const upMatch = matchesTarget((y - 1) * width + cx);
        if (!spanAbove && upMatch) {
          stackX[sp] = cx;
          stackY[sp] = y - 1;
          sp++;
          spanAbove = true;
        } else if (spanAbove && !upMatch) {
          spanAbove = false;
        }
      }

      if (y < height - 1) {
        const downMatch = matchesTarget((y + 1) * width + cx);
        if (!spanBelow && downMatch) {
          stackX[sp] = cx;
          stackY[sp] = y + 1;
          sp++;
          spanBelow = true;
        } else if (spanBelow && !downMatch) {
          spanBelow = false;
        }
      }
    }
  }

  // Phase 2: Commit collected region pixels to imageData
  const totalPixels = width * height;
  for (let pIdx = 0; pIdx < totalPixels; pIdx++) {
    if (filled[pIdx]) {
      const off = pIdx * 4;
      data[off] = fillR;
      data[off + 1] = fillG;
      data[off + 2] = fillB;
      data[off + 3] = 255;
    }
  }

  // Zero-halo anti-aliasing bleed:
  // Pass 1 (8-neighbor): bleed 1px under ink/vector outlines and softly close freehand brush fringes
  const bleed1 = new Uint8Array(width * height);
  const freehandFringeLimit = Math.min(220, Math.max(maxDiff + 110, 175));

  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const pIdx = row + x;
      if (filled[pIdx]) continue;

      const touchesFilled =
        filled[pIdx - 1] ||
        filled[pIdx + 1] ||
        filled[pIdx - width] ||
        filled[pIdx + width] ||
        filled[pIdx - width - 1] ||
        filled[pIdx - width + 1] ||
        filled[pIdx + width - 1] ||
        filled[pIdx + width + 1];

      if (!touchesFilled) continue;

      const inkVal = inkMask ? inkMask[pIdx] : 0;
      const vecVal = vectorBarrierMask ? vectorBarrierMask[pIdx] : 0;

      if (inkVal > 0 || vecVal > 0) {
        // Under-fill outline pixel so crisp ink/vector stroke composites over fillColor (zero white halo)
        const off = pIdx * 4;
        data[off] = fillR;
        data[off + 1] = fillG;
        data[off + 2] = fillB;
        data[off + 3] = 255;
        bleed1[pIdx] = 1;
      } else {
        // Freehand brush stroke anti-aliased fringe closure (never eats solid stroke core)
        const off = pIdx * 4;
        const diff = Math.max(
          Math.abs(data[off] - targetR),
          Math.abs(data[off + 1] - targetG),
          Math.abs(data[off + 2] - targetB)
        );
        if (diff <= freehandFringeLimit) {
          const t = Math.max(
            0.55,
            Math.min(1, 1 - (diff - maxDiff) / Math.max(1, freehandFringeLimit - maxDiff + 40))
          );
          data[off] = Math.round(data[off] * (1 - t) + fillR * t);
          data[off + 1] = Math.round(data[off + 1] * (1 - t) + fillG * t);
          data[off + 2] = Math.round(data[off + 2] * (1 - t) + fillB * t);
          data[off + 3] = 255;
        }
      }
    }
  }

  // Pass 2 (8-neighbor): bleed 1 additional pixel deeper into thick anti-aliased outlines
  // Strictly gated to inkVal > 24 or vecVal > 24 so it NEVER leaks across even a 1px line
  if (inkMask || vectorBarrierMask) {
    for (let y = 1; y < height - 1; y++) {
      const row = y * width;
      for (let x = 1; x < width - 1; x++) {
        const pIdx = row + x;
        if (filled[pIdx] || bleed1[pIdx]) continue;
        const inkVal = inkMask ? inkMask[pIdx] : 0;
        const vecVal = vectorBarrierMask ? vectorBarrierMask[pIdx] : 0;
        if (inkVal <= 24 && vecVal <= 24) continue;

        if (
          bleed1[pIdx - 1] ||
          bleed1[pIdx + 1] ||
          bleed1[pIdx - width] ||
          bleed1[pIdx + width] ||
          bleed1[pIdx - width - 1] ||
          bleed1[pIdx - width + 1] ||
          bleed1[pIdx + width - 1] ||
          bleed1[pIdx + width + 1]
        ) {
          const off = pIdx * 4;
          data[off] = fillR;
          data[off + 1] = fillG;
          data[off + 2] = fillB;
          data[off + 3] = 255;
        }
      }
    }

    if (inkMask) {
      reapplyInkLines(imageData, inkMask);
    }
  }

  return 'filled';
}

export function scanlineFloodFill(
  imageData: ImageData,
  startX: number,
  startY: number,
  fillHex: string,
  tolerance: number,
  inkMask?: Uint8Array | null,
  vectorBarrierMask?: Uint8Array | null
): boolean {
  return (
    scanlineFloodFillWithLocks(
      imageData,
      startX,
      startY,
      fillHex,
      tolerance,
      inkMask,
      vectorBarrierMask
    ) === 'filled'
  );
}

/**
 * Computes an exact pixel clipping mask canvas for the "Stay Inside Lines" (Magic Brush) tool.
 * Detects the enclosed coloring region at (startX, startY) bounded by dark coloring outlines
 * and any vector shape lines, expands 1px cleanly into anti-aliased outline fringes (zero white gap),
 * and returns a canvas where pixels inside the region have alpha = 255 and outside = 0.
 */
export function buildEnclosedRegionMaskCanvas(
  imageData: ImageData,
  startX: number,
  startY: number,
  tolerance: number,
  inkMask?: Uint8Array | null,
  vectorBarrierMask?: Uint8Array | null
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;

  let sx = Math.floor(startX);
  let sy = Math.floor(startY);
  if (sx < 0 || sx >= width || sy < 0 || sy >= height) return null;

  const isBarrier = (pIdx: number): boolean =>
    Boolean(
      (inkMask && inkMask[pIdx] > 64) ||
        (vectorBarrierMask && vectorBarrierMask[pIdx] > 64)
    );

  // If the pointer landed squarely on a thin ink line, nudge up to 4px to grab the adjacent open cell
  if (isBarrier(sy * width + sx)) {
    let found = false;
    for (let r = 1; r <= 4 && !found; r++) {
      for (let dy = -r; dy <= r && !found; dy++) {
        for (let dx = -r; dx <= r && !found; dx++) {
          const nx = sx + dx;
          const ny = sy + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && !isBarrier(ny * width + nx)) {
            sx = nx;
            sy = ny;
            found = true;
          }
        }
      }
    }
    if (!found) return null;
  }

  const startPixelIndex = sy * width + sx;
  const startOffset = startPixelIndex * 4;
  const targetR = data[startOffset];
  const targetG = data[startOffset + 1];
  const targetB = data[startOffset + 2];

  // When an ink outline mask exists (coloring page), clip strictly by ink & vector boundaries so
  // users can smoothly layer multiple brush colors inside the same enclosed coloring region!
  const hasInkLines = Boolean(
    inkMask &&
      (() => {
        for (let i = 0; i < inkMask.length; i += 17) {
          if (inkMask[i] > 64) return true;
        }
        return false;
      })()
  );
  const maxDiff = Math.max(16, Math.min(180, tolerance));

  const visited = new Uint8Array(width * height);
  const region = new Uint8Array(width * height);

  const matchesRegion = (pIdx: number): boolean => {
    if (visited[pIdx]) return false;
    if (isBarrier(pIdx)) return false;
    if (hasInkLines) return true;
    const off = pIdx * 4;
    return (
      Math.abs(data[off] - targetR) <= maxDiff &&
      Math.abs(data[off + 1] - targetG) <= maxDiff &&
      Math.abs(data[off + 2] - targetB) <= maxDiff
    );
  };

  const stackX = new Int32Array(width * height);
  const stackY = new Int32Array(width * height);
  let sp = 0;
  stackX[sp] = sx;
  stackY[sp] = sy;
  sp++;

  while (sp > 0) {
    sp--;
    const x = stackX[sp];
    const y = stackY[sp];
    const rowStart = y * width;

    let left = x;
    while (left >= 0 && matchesRegion(rowStart + left)) left--;
    left++;

    let right = x;
    while (right < width && matchesRegion(rowStart + right)) right++;
    right--;

    let spanAbove = false;
    let spanBelow = false;

    for (let cx = left; cx <= right; cx++) {
      const pIdx = rowStart + cx;
      visited[pIdx] = 1;
      region[pIdx] = 1;

      if (y > 0) {
        const upMatch = matchesRegion((y - 1) * width + cx);
        if (!spanAbove && upMatch) {
          stackX[sp] = cx;
          stackY[sp] = y - 1;
          sp++;
          spanAbove = true;
        } else if (spanAbove && !upMatch) {
          spanAbove = false;
        }
      }

      if (y < height - 1) {
        const downMatch = matchesRegion((y + 1) * width + cx);
        if (!spanBelow && downMatch) {
          stackX[sp] = cx;
          stackY[sp] = y + 1;
          sp++;
          spanBelow = true;
        } else if (spanBelow && !downMatch) {
          spanBelow = false;
        }
      }
    }
  }

  // Expand 1px under ink/vector outline fringe so strokes sit flush against outlines with zero white gap
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const mCtx = maskCanvas.getContext('2d');
  if (!mCtx) return null;

  const maskImg = mCtx.createImageData(width, height);
  const mData = maskImg.data;

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const pIdx = row + x;
      let inside = region[pIdx] === 1;
      if (
        !inside &&
        x > 0 &&
        x < width - 1 &&
        y > 0 &&
        y < height - 1 &&
        ((inkMask && inkMask[pIdx] > 0) || (vectorBarrierMask && vectorBarrierMask[pIdx] > 0))
      ) {
        if (
          region[pIdx - 1] ||
          region[pIdx + 1] ||
          region[pIdx - width] ||
          region[pIdx + width]
        ) {
          inside = true;
        }
      }
      if (inside) {
        mData[pIdx * 4 + 3] = 255;
      }
    }
  }

  mCtx.putImageData(maskImg, 0, 0);
  return maskCanvas;
}

