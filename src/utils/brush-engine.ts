/**
 * Realistic & Creative HTML5 Canvas 2D Brush Textures & Curated Quick Color Palettes
 * - Soft Brush: Smooth, crisp digital coloring stroke
 * - Crayon: Grainy wax texture anchored to deterministic paper-tooth coordinates
 * - Marker: Silky uniform stroke meant to composite via 'multiply' at reduced alpha
 * - Pencil: Fine, textured graphite-like stroke for sketching and shading
 * - Rainbow: Smoothly cycling spectrum ribbon along stroke distance
 * - Glitter: Vibrant stroke with sparkling multi-tone shimmer & star glints
 * - Spray: Soft airbrush mist with radial scatter droplets
 * - Neon: Glowing luminous tube with bright outer aura and crisp white core
 */

export type BrushStyle =
  | 'soft'
  | 'crayon'
  | 'marker'
  | 'pencil'
  | 'rainbow'
  | 'glitter'
  | 'spray'
  | 'neon';

export interface BrushSizePreset {
  id: 'S' | 'M' | 'L' | 'XL';
  size: number;
  label: string;
}

export const BRUSH_SIZE_PRESETS: BrushSizePreset[] = [
  { id: 'S', size: 4, label: 'Small (4px)' },
  { id: 'M', size: 12, label: 'Medium (12px)' },
  { id: 'L', size: 22, label: 'Large (22px)' },
  { id: 'XL', size: 36, label: 'Extra Large (36px)' },
];

export type PalettePresetId = 'brights' | 'pastels' | 'skin' | 'nature';

export interface PaletteSwatch {
  name: string;
  hex: string;
}

export interface PalettePreset {
  id: PalettePresetId;
  label: string;
  swatches: PaletteSwatch[];
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'brights',
    label: 'Brights',
    swatches: [
      { name: 'Cherry Red', hex: '#E63946' },
      { name: 'Coral Pink', hex: '#FF6B6B' },
      { name: 'Hot Pink', hex: '#EC4899' },
      { name: 'Magenta', hex: '#C026D3' },
      { name: 'Orange', hex: '#F97316' },
      { name: 'Sunny Gold', hex: '#FFB703' },
      { name: 'Lemon Yellow', hex: '#FDE047' },
      { name: 'Lime Green', hex: '#84CC16' },
      { name: 'Spring Green', hex: '#22C55E' },
      { name: 'Emerald', hex: '#10B981' },
      { name: 'Sky Teal', hex: '#2A9D8F' },
      { name: 'Cyan', hex: '#06B6D4' },
      { name: 'Sky Blue', hex: '#38BDF8' },
      { name: 'Royal Blue', hex: '#2563EB' },
      { name: 'Grape Purple', hex: '#7C3AED' },
      { name: 'Ink Black', hex: '#1E293B' },
    ],
  },
  {
    id: 'pastels',
    label: 'Pastels',
    swatches: [
      { name: 'Blush Rose', hex: '#FDA4AF' },
      { name: 'Cotton Candy', hex: '#FBCFE8' },
      { name: 'Soft Peach', hex: '#FED7AA' },
      { name: 'Apricot Cream', hex: '#FDE68A' },
      { name: 'Buttercup', hex: '#FEF08A' },
      { name: 'Mint Leaf', hex: '#BBF7D0' },
      { name: 'Pistachio', hex: '#D9F99D' },
      { name: 'Seafoam', hex: '#99F6E4' },
      { name: 'Ice Blue', hex: '#BAE6FD' },
      { name: 'Periwinkle', hex: '#C7D2FE' },
      { name: 'Lavender', hex: '#DDD6FE' },
      { name: 'Lilac Mist', hex: '#F5D0FE' },
      { name: 'Warm Ivory', hex: '#FEF3C7' },
      { name: 'Cloud Gray', hex: '#E2E8F0' },
      { name: 'Silver Mist', hex: '#CBD5E1' },
      { name: 'Paper White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'skin',
    label: 'Skin Tones',
    swatches: [
      { name: 'Porcelain', hex: '#FFF0E5' },
      { name: 'Fair Ivory', hex: '#FDE2CC' },
      { name: 'Light Peach', hex: '#FAD2B4' },
      { name: 'Warm Cream', hex: '#F3C19D' },
      { name: 'Rosy Beige', hex: '#EAB08A' },
      { name: 'Golden Sand', hex: '#DF9F73' },
      { name: 'Honey Tan', hex: '#D18B5D' },
      { name: 'Warm Olive', hex: '#C68652' },
      { name: 'Caramel', hex: '#B57444' },
      { name: 'Toasted Almond', hex: '#A46236' },
      { name: 'Chestnut', hex: '#8D4F29' },
      { name: 'Warm Bronze', hex: '#7A4121' },
      { name: 'Cocoa', hex: '#663419' },
      { name: 'Rich Umber', hex: '#522914' },
      { name: 'Deep Espresso', hex: '#3D1E0F' },
      { name: 'Blush Cheek', hex: '#F48FB1' },
    ],
  },
  {
    id: 'nature',
    label: 'Nature',
    swatches: [
      { name: 'Pine Forest', hex: '#14532D' },
      { name: 'Moss Green', hex: '#3F6212' },
      { name: 'Leaf Green', hex: '#4D7C0F' },
      { name: 'Sage Meadow', hex: '#84A98C' },
      { name: 'Fern', hex: '#52796F' },
      { name: 'Ocean Deep', hex: '#0E7490' },
      { name: 'Lake Blue', hex: '#0284C7' },
      { name: 'Clear Sky', hex: '#7DD3FC' },
      { name: 'Sunlit Ochre', hex: '#EAB308' },
      { name: 'Harvest Gold', hex: '#D97706' },
      { name: 'Terracotta', hex: '#C2410C' },
      { name: 'Clay Red', hex: '#B91C1C' },
      { name: 'Tree Bark', hex: '#78350F' },
      { name: 'Warm Soil', hex: '#92400E' },
      { name: 'River Stone', hex: '#64748B' },
      { name: 'Sandstone', hex: '#D6C7B2' },
    ],
  },
];

export const STUDIO_COLOR_SWATCHES: PaletteSwatch[] = [
  { name: 'Ink Black', hex: '#1E293B' },
  { name: 'Paper White', hex: '#FFFFFF' },
  { name: 'Cool Gray', hex: '#94A3B8' },
  { name: 'Tree Bark', hex: '#78350F' },
  { name: 'Cherry Red', hex: '#E63946' },
  { name: 'Coral Red', hex: '#FF6B6B' },
  { name: 'Tangerine', hex: '#F97316' },
  { name: 'Sunny Gold', hex: '#FFB703' },
  { name: 'Lemon Yellow', hex: '#FDE047' },
  { name: 'Lime Green', hex: '#84CC16' },
  { name: 'Spring Green', hex: '#22C55E' },
  { name: 'Forest Green', hex: '#15803D' },
  { name: 'Ocean Teal', hex: '#14B8A6' },
  { name: 'Sky Blue', hex: '#38BDF8' },
  { name: 'Royal Blue', hex: '#2563EB' },
  { name: 'Indigo', hex: '#6366F1' },
  { name: 'Grape Purple', hex: '#9333EA' },
  { name: 'Hot Pink', hex: '#EC4899' },
  { name: 'Blush Pink', hex: '#FDA4AF' },
  { name: 'Fair Peach', hex: '#FDE2CC' },
  { name: 'Warm Tan', hex: '#DF9F73' },
  { name: 'Chestnut', hex: '#8D4F29' },
];

export interface BrushPoint {
  x: number;
  y: number;
}

export interface BrushDrawOptions {
  rainbowHue?: number;
}

export function advanceRainbowHue(currentHue: number, distance: number): number {
  return (currentHue + Math.max(0.8, distance * 0.55)) % 360;
}

/**
 * Deterministic spatial hash in [0, 1) anchored to paper coordinates (ix, iy)
 * so crayon, pencil, glitter, and spray textures feel crisp and organic.
 */
function paperNoise(ix: number, iy: number, salt = 0): number {
  let n = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(salt, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

function stampGlitterDab(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  seedOffset = 0
): void {
  const r = Math.max(4, radius);
  // Soft tinted shimmer base
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  const ix = Math.round(cx) + seedOffset * 13;
  const iy = Math.round(cy) + seedOffset * 7;
  const particleCount = Math.max(7, Math.min(22, Math.round(r * 1.1)));

  for (let i = 0; i < particleCount; i++) {
    const a = paperNoise(ix + i * 3, iy - i * 5, 101) * Math.PI * 2;
    const distNorm = Math.sqrt(paperNoise(ix - i * 7, iy + i * 2, 211));
    const px = cx + Math.cos(a) * r * 1.15 * distNorm;
    const py = cy + Math.sin(a) * r * 1.15 * distNorm;
    const tonePick = paperNoise(ix + i * 11, iy + i * 13, 307);
    const sizePick = paperNoise(ix - i * 5, iy - i * 9, 409);

    if (tonePick > 0.76) {
      // Pure bright white star sparkle
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#FFFFFF';
      drawFourPointSparkle(ctx, px, py, Math.max(2, r * 0.28 * (0.6 + sizePick * 0.6)));
    } else if (tonePick > 0.56) {
      // Warm gold glint
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.2, 1.4 + sizePick * 1.8), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Vivid base color glitter fleck
      ctx.globalAlpha = 0.72 + sizePick * 0.26;
      ctx.fillStyle = color;
      const fleck = Math.max(1.5, 1.8 + sizePick * 2.2);
      ctx.fillRect(px - fleck / 2, py - fleck / 2, fleck, fleck);
    }
  }
}

function stampSprayDab(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  seedOffset = 0
): void {
  const r = Math.max(6, radius);
  const ix = Math.round(cx) + seedOffset * 19;
  const iy = Math.round(cy) + seedOffset * 11;
  const count = Math.max(18, Math.min(68, Math.round(r * 2.6)));

  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const angle = paperNoise(ix + i * 5, iy - i * 3, 503) * Math.PI * 2;
    // Center-weighted mist distribution
    const u1 = paperNoise(ix - i * 11, iy + i * 7, 607);
    const u2 = paperNoise(ix + i * 13, iy + i * 17, 709);
    const radial = ((u1 + u2) * 0.5) * r;
    const px = cx + Math.cos(angle) * radial;
    const py = cy + Math.sin(angle) * radial;
    const dotR = 0.7 + paperNoise(ix + i * 2, iy - i * 9, 811) * 1.4;
    const edgeFade = 1 - Math.min(1, radial / r) * 0.65;
    ctx.globalAlpha = (0.18 + u1 * 0.24) * edgeFade;
    ctx.beginPath();
    ctx.arc(px, py, dotR, 0, Math.PI * 2);
    ctx.fill();
  }
}

function stampCrayonDab(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
): void {
  const r = Math.max(2, radius);
  const grainStep = r > 12 ? 2 : 1.5;
  const minX = Math.floor(cx - r);
  const maxX = Math.ceil(cx + r);
  const minY = Math.floor(cy - r);
  const maxY = Math.ceil(cy + r);
  const rSq = r * r;

  ctx.fillStyle = color;
  for (let y = minY; y <= maxY; y += grainStep) {
    const dy = y - cy;
    const dySq = dy * dy;
    for (let x = minX; x <= maxX; x += grainStep) {
      const dx = x - cx;
      const distSq = dx * dx + dySq;
      if (distSq > rSq) continue;

      const gx = Math.floor(x / grainStep);
      const gy = Math.floor(y / grainStep);
      const tooth = paperNoise(gx, gy, 17);
      const fine = paperNoise(gx + 11, gy - 7, 53);

      // Denser wax in the core, speckly paper-tooth falloff near edges
      const edgeNorm = Math.sqrt(distSq) / r;
      const coverageThreshold = 0.24 + edgeNorm * 0.56;
      if (tooth < coverageThreshold) continue;

      const alpha = Math.min(0.95, 0.35 + (tooth - coverageThreshold) * 1.15);
      const dotSize = grainStep * (0.75 + fine * 0.55);
      ctx.globalAlpha = alpha;
      ctx.fillRect(x, y, dotSize, dotSize);
    }
  }
}

function stampPencilDab(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
): void {
  const r = Math.max(1.1, radius);
  const step = Math.max(1, r > 6 ? 1.5 : 1);
  const minX = Math.floor(cx - r);
  const maxX = Math.ceil(cx + r);
  const minY = Math.floor(cy - r);
  const maxY = Math.ceil(cy + r);
  const rSq = r * r;

  ctx.fillStyle = color;
  for (let y = minY; y <= maxY; y += step) {
    const dy = y - cy;
    const dySq = dy * dy;
    for (let x = minX; x <= maxX; x += step) {
      const dx = x - cx;
      const distSq = dx * dx + dySq;
      if (distSq > rSq) continue;

      const gx = Math.floor(x);
      const gy = Math.floor(y);
      const grain = paperNoise(gx, gy, 91);
      const edgeNorm = Math.sqrt(distSq) / r;
      if (grain < 0.32 + edgeNorm * 0.45) continue;

      ctx.globalAlpha = Math.min(0.76, 0.22 + (grain - 0.3) * 0.72);
      ctx.fillRect(x, y, step, step);
    }
  }
}

/**
 * Renders a single textured dab onto an offscreen stroke canvas.
 */
export function drawTexturedBrushDab(
  ctx: CanvasRenderingContext2D,
  pt: BrushPoint,
  color: string,
  size: number,
  style: BrushStyle,
  options?: BrushDrawOptions
): void {
  ctx.save();
  if (style === 'soft') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(1, size / 2), 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'marker') {
    const markerWidth = Math.max(8, size * 1.15);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, markerWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'crayon') {
    stampCrayonDab(ctx, pt.x, pt.y, Math.max(2.5, (size * 1.05) / 2), color);
  } else if (style === 'pencil') {
    const pencilRadius = Math.max(1.2, (size * 0.44) / 2);
    stampPencilDab(ctx, pt.x, pt.y, pencilRadius, color);
  } else if (style === 'rainbow') {
    const hue = options?.rainbowHue ?? 0;
    ctx.fillStyle = `hsl(${Math.round(hue) % 360}, 92%, 54%)`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(2, (size * 1.08) / 2), 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'glitter') {
    stampGlitterDab(ctx, pt.x, pt.y, Math.max(5, size * 0.65), color);
  } else if (style === 'spray') {
    stampSprayDab(ctx, pt.x, pt.y, Math.max(8, size * 0.95), color);
  } else if (style === 'neon') {
    const outerR = Math.max(3, size * 0.48);
    ctx.shadowColor = color;
    ctx.shadowBlur = Math.max(10, size * 1.15);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, outerR, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(1.5, size * 0.18), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Renders a continuous textured stroke segment from `from` to `to` onto an offscreen stroke canvas.
 */
export function drawTexturedBrushSegment(
  ctx: CanvasRenderingContext2D,
  from: BrushPoint,
  to: BrushPoint,
  color: string,
  size: number,
  style: BrushStyle,
  options?: BrushDrawOptions
): void {
  ctx.save();
  if (style === 'soft') {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (style === 'marker') {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(8, size * 1.15);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);

  if (style === 'rainbow') {
    const startHue = options?.rainbowHue ?? 0;
    const width = Math.max(3, size * 1.08);
    const steps = Math.max(1, Math.ceil(dist / 4));
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    let prevX = from.x;
    let prevY = from.y;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const nx = from.x + dx * t;
      const ny = from.y + dy * t;
      const segHue = (startHue + dist * t * 0.55) % 360;
      ctx.strokeStyle = `hsl(${Math.round(segHue)}, 92%, 54%)`;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      prevX = nx;
      prevY = ny;
    }
    ctx.restore();
    return;
  }

  if (style === 'neon') {
    const outerWidth = Math.max(4, size * 0.94);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = Math.max(10, size * 1.15);
    ctx.strokeStyle = color;
    ctx.lineWidth = outerWidth;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // Bright luminous white core
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, size * 0.34);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (style === 'glitter') {
    const radius = Math.max(5, size * 0.65);
    const spacing = Math.max(4, radius * 0.55);
    const steps = Math.max(1, Math.ceil(dist / spacing));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      stampGlitterDab(ctx, from.x + dx * t, from.y + dy * t, radius, color, i);
    }
    ctx.restore();
    return;
  }

  if (style === 'spray') {
    const radius = Math.max(8, size * 0.95);
    const spacing = Math.max(5, radius * 0.42);
    const steps = Math.max(1, Math.ceil(dist / spacing));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      stampSprayDab(ctx, from.x + dx * t, from.y + dy * t, radius, color, i);
    }
    ctx.restore();
    return;
  }

  if (style === 'crayon') {
    const radius = Math.max(2.5, (size * 1.05) / 2);
    const spacing = Math.max(2, radius * 0.35);
    const steps = Math.max(1, Math.ceil(dist / spacing));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      stampCrayonDab(ctx, from.x + dx * t, from.y + dy * t, radius, color);
    }
    ctx.restore();
    return;
  }

  // Pencil: crisp faint graphite core + subtle paper-tooth speckles
  const pencilWidth = Math.max(1.5, size * 0.44);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = Math.max(1, pencilWidth * 0.55);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();

  const radius = Math.max(1.2, pencilWidth / 2);
  const spacing = Math.max(1.4, radius * 0.45);
  const steps = Math.max(1, Math.ceil(dist / spacing));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    stampPencilDab(ctx, from.x + dx * t, from.y + dy * t, radius, color);
  }
  ctx.restore();
}

export interface LineColorPreset {
  id: string;
  name: string;
  hex: string;
}

export const LINE_COLOR_PRESETS: LineColorPreset[] = [
  { id: 'black', name: 'Classic Black', hex: '#000000' },
  { id: 'brown', name: 'Warm Brown', hex: '#5C3A21' },
  { id: 'navy', name: 'Navy Blue', hex: '#1E3A8A' },
  { id: 'purple', name: 'Soft Purple', hex: '#6B21A8' },
  { id: 'forest', name: 'Forest Green', hex: '#166534' },
  { id: 'gold', name: 'Gold', hex: '#B45309' },
];

/**
 * Pre-renders the immutable ink outline mask into a transparent alpha canvas
 * preserving every smooth anti-aliased edge pixel (0..255 alpha).
 * Used as the clean source mask for instant GPU `source-in` line-color tinting.
 */
export function buildInkOverlayCanvas(
  inkMask: Uint8Array,
  width: number,
  height: number
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const len = inkMask.length;
  for (let i = 0; i < len; i++) {
    const ink = inkMask[i];
    if (ink > 0) {
      const off = i * 4;
      data[off] = 0;
      data[off + 1] = 0;
      data[off + 2] = 0;
      data[off + 3] = ink;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Non-destructively renders the top line-art overlay canvas tinted with `lineColor`
 * using hardware-accelerated `source-in` compositing so smooth anti-aliased edges
 * and background transparency are preserved at 60 FPS without ever modifying `inkMask`.
 */
export function renderTintedLineOverlayCanvas(
  targetCanvas: HTMLCanvasElement,
  inkAlphaCanvas: HTMLCanvasElement | null,
  lineColor: string
): void {
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = targetCanvas;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);
  if (inkAlphaCanvas && inkAlphaCanvas.width > 0 && inkAlphaCanvas.height > 0) {
    ctx.drawImage(inkAlphaCanvas, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = /^#[0-9a-f]{6}$/i.test(lineColor) ? lineColor : '#000000';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}
