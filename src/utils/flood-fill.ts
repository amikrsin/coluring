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

export type FillMode = 'solid' | 'gradient';

export type GradientDirection = 'vertical' | 'horizontal' | 'diagonal' | 'radial';

export interface GradientFillConfig {
  color1: string;
  color2: string;
  /** Optional intermediate stops for multi-tone kid presets like Rainbow, Unicorn, or Gold */
  midStops?: string[];
  direction: GradientDirection;
  presetId?: string;
}

export interface GradientPreset {
  id: string;
  name: string;
  color1: string;
  color2: string;
  midStops?: string[];
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'sunset',
    name: 'Sunset',
    color1: '#FF6B6B',
    midStops: ['#FF9F43'],
    color2: '#FFE066',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    color1: '#0284C7',
    midStops: ['#22D3EE'],
    color2: '#A5F3FC',
  },
  {
    id: 'rainbow',
    name: 'Rainbow',
    color1: '#FF85A1',
    midStops: ['#FDE047', '#6EE7B7', '#60A5FA'],
    color2: '#C084FC',
  },
  {
    id: 'unicorn',
    name: 'Unicorn',
    color1: '#F472B6',
    midStops: ['#C084FC'],
    color2: '#67E8F9',
  },
  {
    id: 'forest',
    name: 'Forest',
    color1: '#15803D',
    midStops: ['#4ADE80'],
    color2: '#D9F99D',
  },
  {
    id: 'gold',
    name: 'Gold',
    color1: '#D97706',
    midStops: ['#FEF08A'],
    color2: '#F59E0B',
  },
];

export function getGradientStops(config: GradientFillConfig): string[] {
  return [config.color1, ...(config.midStops || []), config.color2];
}

export function buildCssGradient(config: GradientFillConfig): string {
  const stops = getGradientStops(config).join(', ');
  switch (config.direction) {
    case 'horizontal':
      return `linear-gradient(90deg, ${stops})`;
    case 'diagonal':
      return `linear-gradient(135deg, ${stops})`;
    case 'radial':
      return `radial-gradient(circle, ${stops})`;
    case 'vertical':
    default:
      return `linear-gradient(180deg, ${stops})`;
  }
}

export function swapGradientConfig(config: GradientFillConfig): GradientFillConfig {
  return {
    ...config,
    color1: config.color2,
    color2: config.color1,
    midStops: config.midStops ? [...config.midStops].reverse() : undefined,
    presetId: undefined,
  };
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) {
    return { r: 0, g: 0, b: 0 };
  }
  const intVal = parseInt(full, 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

/**
 * Builds an immutable luminance mask of original neutral dark ink outlines (0 = paper/color, 255 = pure black ink)
 * automatically from ANY rendered SVG, PNG, JPG, or PDF coloring page.
 * Saturation-aware: a pixel is treated as outline ink only when it is BOTH dark and neutral/grayscale
 * (chroma = max(R, G, B) - min(R, G, B) < 28), plus immediately adjacent neutral anti-aliased fringe pixels.
 * Saturated colored graphics (reference flags, color guides, legends, multi-color art) stay 0 so they
 * remain completely transparent on the top line-art layer and retain exact original RGB colors.
 */
export function buildInkMask(baseImageData: ImageData, lineThreshold = 232): Uint8Array {
  const { data, width, height } = baseImageData;
  const total = width * height;
  const mask = new Uint8Array(total);
  const coreNeutralInk = new Uint8Array(total);
  const denom = Math.max(1, lineThreshold - 17);
  const darkLumLimit = Math.min(180, lineThreshold);
  const maxInkChroma = 28;

  // Pass 1: Core dark neutral outline pixels (lum < ~180 AND chroma < 28)
  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    if (data[idx + 3] < 16) continue;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const chroma = maxC - minC;
    if (chroma >= maxInkChroma) continue;

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < darkLumLimit) {
      coreNeutralInk[i] = 1;
      mask[i] = Math.min(255, Math.round(((lineThreshold - lum) / denom) * 255));
    }
  }

  // Pass 2: Neutral anti-aliased outline fringe (180 <= lum < lineThreshold) touching core neutral ink
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const i = row + x;
      if (coreNeutralInk[i]) continue;

      const idx = i * 4;
      if (data[idx + 3] < 16) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const chroma = maxC - minC;
      if (chroma >= maxInkChroma) continue;

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum >= lineThreshold) continue;

      // Reject light-tinted color fringes (e.g. dark blue/red anti-aliased against white paper)
      const tintRatio = chroma / Math.max(1, 255 - minC);
      if (tintRatio >= 0.22) continue;

      let nearCore = false;
      for (let dy = -1; dy <= 1 && !nearCore; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        const nRow = ny * width;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx >= 0 && nx < width && coreNeutralInk[nRow + nx]) {
            nearCore = true;
            break;
          }
        }
      }

      if (nearCore) {
        mask[i] = Math.min(255, Math.round(((lineThreshold - lum) / denom) * 255));
      }
    }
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

/**
 * Returns a clean copy of `baseImageData` with neutral dark/gray line-art pixels lifted to pure
 * white paper (#FFFFFF) so the bottom paint canvas holds only user coloring and original colored
 * guides while the top line-art overlay canvas renders crisp, recolorable, toggleable outlines.
 */
export function stripNeutralInkFromPaintBase(
  baseImageData: ImageData,
  inkMask: Uint8Array
): ImageData {
  const out = new ImageData(
    new Uint8ClampedArray(baseImageData.data),
    baseImageData.width,
    baseImageData.height
  );
  const data = out.data;
  const len = inkMask.length;
  for (let i = 0; i < len; i++) {
    if (inkMask[i] > 0) {
      const idx = i * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      if (chroma < 28) {
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = 255;
      }
    }
  }
  return out;
}

export interface FloodFillLockOptions {
  /** Block filling open regions that touch the outer canvas edge (page background / white space). */
  lockBackground?: boolean;
  /** Block overwriting regions that are already colored (non-white paper pixels). */
  lockColoredAreas?: boolean;
  /**
   * When true, keep using `inkMask` strictly for region detection and anti-aliased fringe bleed,
   * but skip baking black ink pixels back onto the paint ImageData because a dedicated top
   * line-art overlay layer renders the outlines non-destructively.
   */
  skipReapplyInk?: boolean;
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

    if (inkMask && !options?.skipReapplyInk) {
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
 * Bounded-region Gradient Flood-Fill engine:
 * 1. Detects all connected pixels inside black outlines / vector borders using the exact same
 *    scanline flood-fill logic, tolerance, Background Lock, and Colour Locking guards.
 * 2. Computes that detected region's tight bounding box (minX, maxX, minY, maxY).
 * 3. Smoothly interpolates the gradient (vertical, horizontal, diagonal, or radial) across ONLY
 *    the detected region + 2-pass zero-halo anti-aliased fringe, then re-applies crisp dark ink lines.
 */
export function scanlineGradientFloodFillWithLocks(
  imageData: ImageData,
  startX: number,
  startY: number,
  gradient: GradientFillConfig,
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

  // Nudge up to 2px if the tap landed directly on an anti-aliased outline edge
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

  // If the region is already filled with a previous gradient (pixels vary smoothly inside an
  // ink-enclosed cell), allow re-filling the entire ink-enclosed cell cleanly when ink lines exist
  // AND the user tapped an already-colored (non-white) pixel; otherwise match by color tolerance.
  const startMinC = Math.min(targetR, targetG, targetB);
  const startMaxC = Math.max(targetR, targetG, targetB);
  const startIsColored = !(startMinC >= 236 && startMaxC - startMinC <= 14);
  const hasInkLines = Boolean(
    inkMask &&
      (() => {
        for (let i = 0; i < inkMask.length; i += 17) {
          if (inkMask[i] > 64) return true;
        }
        return false;
      })()
  );
  const useInkBoundedOverwrite = startIsColored && hasInkLines;

  const maxDiff = Math.max(20, Math.min(180, tolerance));
  const visited = new Uint8Array(width * height);
  const filled = new Uint8Array(width * height);

  const matchesTarget = (pixelIdx: number): boolean => {
    if (visited[pixelIdx]) return false;
    if (inkMask && inkMask[pixelIdx] > 64) return false;
    if (vectorBarrierMask && vectorBarrierMask[pixelIdx] > 64) return false;
    if (useInkBoundedOverwrite) return true;
    const off = pixelIdx * 4;
    const dr = Math.abs(data[off] - targetR);
    const dg = Math.abs(data[off + 1] - targetG);
    const db = Math.abs(data[off + 2] - targetB);
    return dr <= maxDiff && dg <= maxDiff && db <= maxDiff;
  };

  // Phase 1: Collect connected region pixels + tight bounding box BEFORE mutating imageData
  const stackX = new Int32Array(width * height);
  const stackY = new Int32Array(width * height);
  let sp = 0;
  stackX[sp] = sx;
  stackY[sp] = sy;
  sp++;

  const lockBg = Boolean(options?.lockBackground);
  let minX = width;
  let maxX = -1;
  let minY = height;
  let maxY = -1;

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

    if (lockBg && (left === 0 || right === width - 1 || y === 0 || y === height - 1)) {
      return 'locked-background';
    }

    if (left < minX) minX = left;
    if (right > maxX) maxX = right;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;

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

  if (maxX < minX || maxY < minY) return 'noop';

  // Phase 2: Precompute gradient stops & bounding-box sampler
  const rgbStops = getGradientStops(gradient).map(hexToRgb);
  const stopCount = rgbStops.length;
  const lastStopIdx = Math.max(1, stopCount - 1);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const maxRadius = Math.max(1, Math.hypot(spanX * 0.5, spanY * 0.5));
  const dir = gradient.direction;

  let sampledR = 0;
  let sampledG = 0;
  let sampledB = 0;

  const sampleAt = (px: number, py: number): void => {
    let t = 0;
    if (dir === 'horizontal') {
      t = (px - minX) / spanX;
    } else if (dir === 'diagonal') {
      t = 0.5 * ((px - minX) / spanX + (py - minY) / spanY);
    } else if (dir === 'radial') {
      t = Math.hypot(px - centerX, py - centerY) / maxRadius;
    } else {
      t = (py - minY) / spanY;
    }

    if (t <= 0) {
      sampledR = rgbStops[0].r;
      sampledG = rgbStops[0].g;
      sampledB = rgbStops[0].b;
      return;
    }
    if (t >= 1) {
      const last = rgbStops[stopCount - 1];
      sampledR = last.r;
      sampledG = last.g;
      sampledB = last.b;
      return;
    }

    const scaled = t * lastStopIdx;
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const cA = rgbStops[idx];
    const cB = rgbStops[Math.min(stopCount - 1, idx + 1)];
    sampledR = Math.round(cA.r + (cB.r - cA.r) * frac);
    sampledG = Math.round(cA.g + (cB.g - cA.g) * frac);
    sampledB = Math.round(cA.b + (cB.b - cA.b) * frac);
  };

  // Write smoothly interpolated gradient ONLY to detected region pixels inside [minX..maxX, minY..maxY]
  for (let y = minY; y <= maxY; y++) {
    const row = y * width;
    for (let x = minX; x <= maxX; x++) {
      const pIdx = row + x;
      if (filled[pIdx]) {
        sampleAt(x, y);
        const off = pIdx * 4;
        data[off] = sampledR;
        data[off + 1] = sampledG;
        data[off + 2] = sampledB;
        data[off + 3] = 255;
      }
    }
  }

  // Phase 3: Zero-halo anti-aliasing bleed limited cleanly around the region bounding box
  const bleed1 = new Uint8Array(width * height);
  const freehandFringeLimit = Math.min(220, Math.max(maxDiff + 110, 175));
  const yStart = Math.max(1, minY - 1);
  const yEnd = Math.min(height - 2, maxY + 1);
  const xStart = Math.max(1, minX - 1);
  const xEnd = Math.min(width - 2, maxX + 1);

  for (let y = yStart; y <= yEnd; y++) {
    const row = y * width;
    for (let x = xStart; x <= xEnd; x++) {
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
        sampleAt(x, y);
        const off = pIdx * 4;
        data[off] = sampledR;
        data[off + 1] = sampledG;
        data[off + 2] = sampledB;
        data[off + 3] = 255;
        bleed1[pIdx] = 1;
      } else if (!useInkBoundedOverwrite) {
        const off = pIdx * 4;
        const diff = Math.max(
          Math.abs(data[off] - targetR),
          Math.abs(data[off + 1] - targetG),
          Math.abs(data[off + 2] - targetB)
        );
        if (diff <= freehandFringeLimit) {
          sampleAt(x, y);
          const blend = Math.max(
            0.55,
            Math.min(1, 1 - (diff - maxDiff) / Math.max(1, freehandFringeLimit - maxDiff + 40))
          );
          data[off] = Math.round(data[off] * (1 - blend) + sampledR * blend);
          data[off + 1] = Math.round(data[off + 1] * (1 - blend) + sampledG * blend);
          data[off + 2] = Math.round(data[off + 2] * (1 - blend) + sampledB * blend);
          data[off + 3] = 255;
        }
      }
    }
  }

  // Pass 2: 1 additional pixel deeper into thick anti-aliased outlines (strictly gated to ink/vector > 24)
  if (inkMask || vectorBarrierMask) {
    const y2Start = Math.max(1, minY - 2);
    const y2End = Math.min(height - 2, maxY + 2);
    const x2Start = Math.max(1, minX - 2);
    const x2End = Math.min(width - 2, maxX + 2);

    for (let y = y2Start; y <= y2End; y++) {
      const row = y * width;
      for (let x = x2Start; x <= x2End; x++) {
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
          sampleAt(x, y);
          const off = pIdx * 4;
          data[off] = sampledR;
          data[off + 1] = sampledG;
          data[off + 2] = sampledB;
          data[off + 3] = 255;
        }
      }
    }

    if (inkMask && !options?.skipReapplyInk) {
      reapplyInkLines(imageData, inkMask);
    }
  }

  return 'filled';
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

