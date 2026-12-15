import { GradientFillConfig, getGradientStops } from './flood-fill';

export type VectorLineStyle = 'solid' | 'dashed' | 'dotted';

export type VectorShapeKind =
  | 'line'
  | 'curve'
  | 'arrow'
  | 'circle'
  | 'half-circle'
  | 'rectangle'
  | 'rounded-rectangle'
  | 'polygon'
  | 'triangle'
  | 'right-triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up'
  | 'arrow-down'
  | 'star-4'
  | 'star-5'
  | 'star-6'
  | 'callout-rect'
  | 'callout-oval'
  | 'callout-cloud'
  | 'heart'
  | 'lightning';

export type VectorStampKind = 'check' | 'cross' | 'star' | 'heart' | 'smiley' | 'sun';

export type VectorObjectKind = VectorShapeKind | 'text' | 'stamp' | 'group';

export interface Point2D {
  x: number;
  y: number;
}

export interface VectorEraseStroke {
  /** Points in object-local normalized coordinates: nx = lx / width, ny = ly / height */
  points: Point2D[];
  /** Eraser radius relative to Math.min(width, height) */
  radiusNorm: number;
}

export interface WorksheetVectorObject {
  id: string;
  kind: VectorObjectKind;
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotation: number; // radians, clockwise around (cx, cy)
  color: string;
  /** Optional interior fill color attached directly to closed vector shapes (or group children) */
  fill?: string;
  /** Optional interior gradient fill attached directly to closed vector shapes */
  fillGradient?: GradientFillConfig;
  /** When true, prevents Paint Bucket or Clear Fill from modifying this shape's fill color */
  fillLocked?: boolean;
  strokeWidth: number;
  lineStyle: VectorLineStyle;
  text?: string;
  fontSize?: number;
  stampKind?: VectorStampKind;
  /** Normalized [-0.5..0.5] vertices for user-drawn 'polygon' shapes */
  polygonPoints?: Point2D[];
  /** Normalized [-0.5..0.5] [start, control, end] points for MS Paint 'curve' shapes */
  curvePoints?: [Point2D, Point2D, Point2D];
  /** Child shapes stored in group-local coordinates relative to group (cx, cy) */
  children?: WorksheetVectorObject[];
  /** Non-destructive destination-out trim strokes attached to this object */
  eraseStrokes?: VectorEraseStroke[];
}

export type TransformHandleId = 'nw' | 'ne' | 'se' | 'sw' | 'rotate';

export interface WorldBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

export interface SnapGuideLines {
  x?: number;
  y?: number;
}

const SELECTION_PAD = 8;
const ROTATE_HANDLE_OFFSET = 28;
const TEXT_FONT_FAMILY =
  '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

let measureCtx: CanvasRenderingContext2D | null = null;

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!measureCtx) {
    const c = document.createElement('canvas');
    measureCtx = c.getContext('2d');
  }
  return measureCtx;
}

export function createVectorId(): string {
  return `vec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function cloneVectorObject(item: WorksheetVectorObject): WorksheetVectorObject {
  return {
    ...item,
    fillGradient: item.fillGradient
      ? {
          ...item.fillGradient,
          midStops: item.fillGradient.midStops ? [...item.fillGradient.midStops] : undefined,
        }
      : undefined,
    polygonPoints: item.polygonPoints
      ? item.polygonPoints.map((p) => ({ x: p.x, y: p.y }))
      : undefined,
    curvePoints: item.curvePoints
      ? [
          { x: item.curvePoints[0].x, y: item.curvePoints[0].y },
          { x: item.curvePoints[1].x, y: item.curvePoints[1].y },
          { x: item.curvePoints[2].x, y: item.curvePoints[2].y },
        ]
      : undefined,
    children: item.children ? item.children.map(cloneVectorObject) : undefined,
    eraseStrokes: item.eraseStrokes
      ? item.eraseStrokes.map((s) => ({
          radiusNorm: s.radiusNorm,
          points: s.points.map((p) => ({ x: p.x, y: p.y })),
        }))
      : undefined,
  };
}

export function cloneVectorObjects(items: WorksheetVectorObject[]): WorksheetVectorObject[] {
  return items.map(cloneVectorObject);
}

export function getVectorLineDash(style: VectorLineStyle, strokeWidth: number): number[] {
  const unit = Math.max(4, strokeWidth);
  if (style === 'dashed') return [unit * 2.4, unit * 1.4];
  if (style === 'dotted') return [1, unit * 1.9];
  return [];
}

export function worldToLocal(pt: Point2D, obj: WorksheetVectorObject): Point2D {
  const dx = pt.x - obj.cx;
  const dy = pt.y - obj.cy;
  const cos = Math.cos(-obj.rotation);
  const sin = Math.sin(-obj.rotation);
  return {
    x: dx * cos - dy * sin,
    y: dx * sin + dy * cos,
  };
}

export function localToWorld(local: Point2D, obj: WorksheetVectorObject): Point2D {
  const cos = Math.cos(obj.rotation);
  const sin = Math.sin(obj.rotation);
  return {
    x: obj.cx + local.x * cos - local.y * sin,
    y: obj.cy + local.x * sin + local.y * cos,
  };
}

export function getObjectWorldBounds(obj: WorksheetVectorObject): WorldBounds {
  const hw = obj.width / 2;
  const hh = obj.height / 2;
  const corners = [
    localToWorld({ x: -hw, y: -hh }, obj),
    localToWorld({ x: hw, y: -hh }, obj),
    localToWorld({ x: hw, y: hh }, obj),
    localToWorld({ x: -hw, y: hh }, obj),
  ];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of corners) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

export function getCombinedWorldBounds(objects: WorksheetVectorObject[]): WorldBounds | null {
  if (objects.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const obj of objects) {
    const b = getObjectWorldBounds(obj);
    if (b.minX < minX) minX = b.minX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.maxY > maxY) maxY = b.maxY;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

export function measureTextDimensions(
  text: string,
  fontSize: number
): { width: number; height: number } {
  const lines = text.split('\n');
  const ctx = getMeasureContext();
  let maxLineW = fontSize * 1.2;

  if (ctx) {
    ctx.font = `800 ${fontSize}px ${TEXT_FONT_FAMILY}`;
    for (const line of lines) {
      const w = ctx.measureText(line || ' ').width;
      if (w > maxLineW) maxLineW = w;
    }
  } else {
    const longest = Math.max(1, ...lines.map((l) => l.length));
    maxLineW = longest * fontSize * 0.6;
  }

  const lineHeight = fontSize * 1.24;
  return {
    width: Math.max(32, Math.ceil(maxLineW + 18)),
    height: Math.max(Math.ceil(lineHeight + 8), Math.ceil(lines.length * lineHeight + 10)),
  };
}

export function createTextVectorObject(
  pt: Point2D,
  text: string,
  color: string,
  fontSize: number
): WorksheetVectorObject {
  const trimmed = text.trim();
  const { width, height } = measureTextDimensions(trimmed, fontSize);
  return {
    id: createVectorId(),
    kind: 'text',
    cx: pt.x,
    cy: pt.y,
    width,
    height,
    rotation: 0,
    color,
    strokeWidth: 4,
    lineStyle: 'solid',
    text: trimmed,
    fontSize,
  };
}

export function createStampVectorObject(
  stampKind: VectorStampKind,
  start: Point2D,
  end: Point2D,
  color: string,
  strokeWidth: number
): WorksheetVectorObject {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 12) {
    const defaultSize = Math.max(54, Math.min(96, Math.round(strokeWidth * 5.2)));
    return {
      id: createVectorId(),
      kind: 'stamp',
      stampKind,
      cx: start.x,
      cy: start.y,
      width: defaultSize,
      height: defaultSize,
      rotation: 0,
      color,
      strokeWidth,
      lineStyle: 'solid',
    };
  }

  const side = Math.max(28, Math.max(Math.abs(dx), Math.abs(dy)));
  const endX = start.x + (dx >= 0 ? side : -side);
  const endY = start.y + (dy >= 0 ? side : -side);
  return {
    id: createVectorId(),
    kind: 'stamp',
    stampKind,
    cx: (start.x + endX) / 2,
    cy: (start.y + endY) / 2,
    width: side,
    height: side,
    rotation: 0,
    color,
    strokeWidth,
    lineStyle: 'solid',
  };
}

export function constrainShapeEndPoint(
  kind: VectorShapeKind,
  start: Point2D,
  end: Point2D,
  shiftKey: boolean
): Point2D {
  if (!shiftKey) return end;
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  if (kind === 'line' || kind === 'arrow' || kind === 'curve' || kind === 'polygon') {
    const dist = Math.hypot(dx, dy);
    const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    return {
      x: start.x + dist * Math.cos(angle),
      y: start.y + dist * Math.sin(angle),
    };
  }

  if (kind === 'half-circle') {
    if (Math.abs(dx) >= Math.abs(dy)) {
      return { x: end.x, y: start.y };
    }
    return { x: start.x, y: end.y };
  }

  // All 2D area shapes constrain cleanly to 1:1 proportions when Shift is held
  const side = Math.max(Math.abs(dx), Math.abs(dy));
  return {
    x: start.x + (dx >= 0 ? side : -side),
    y: start.y + (dy >= 0 ? side : -side),
  };
}

/**
 * Builds a tight-bounded quadratic Bezier 'curve' vector object from 3 world points:
 * start p0, quadratic control ctrl, and end p1.
 */
export function createCurveVectorObject(
  p0: Point2D,
  ctrl: Point2D,
  p1: Point2D,
  color: string,
  strokeWidth: number,
  lineStyle: VectorLineStyle
): WorksheetVectorObject | null {
  if (Math.hypot(p1.x - p0.x, p1.y - p0.y) < 3) return null;

  let minX = Math.min(p0.x, p1.x);
  let maxX = Math.max(p0.x, p1.x);
  let minY = Math.min(p0.y, p1.y);
  let maxY = Math.max(p0.y, p1.y);

  // Sample curve tightly so bounding box wraps the rendered arc accurately
  const samples = 24;
  for (let i = 1; i < samples; i++) {
    const t = i / samples;
    const mt = 1 - t;
    const x = mt * mt * p0.x + 2 * mt * t * ctrl.x + t * t * p1.x;
    const y = mt * mt * p0.y + 2 * mt * t * ctrl.y + t * t * p1.y;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const width = Math.max(20, maxX - minX);
  const height = Math.max(20, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const norm = (p: Point2D): Point2D => ({
    x: (p.x - cx) / width,
    y: (p.y - cy) / height,
  });

  return {
    id: createVectorId(),
    kind: 'curve',
    cx,
    cy,
    width,
    height,
    rotation: 0,
    color,
    strokeWidth,
    lineStyle,
    curvePoints: [norm(p0), norm(ctrl), norm(p1)],
  };
}

/**
 * Builds a closed custom 'polygon' vector object from 3+ world-space vertices.
 */
export function createPolygonVectorObject(
  vertices: Point2D[],
  color: string,
  strokeWidth: number,
  lineStyle: VectorLineStyle
): WorksheetVectorObject | null {
  if (vertices.length < 3) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const v of vertices) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
  }

  const width = Math.max(12, maxX - minX);
  const height = Math.max(12, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return {
    id: createVectorId(),
    kind: 'polygon',
    cx,
    cy,
    width,
    height,
    rotation: 0,
    color,
    strokeWidth,
    lineStyle,
    polygonPoints: vertices.map((v) => ({
      x: (v.x - cx) / width,
      y: (v.y - cy) / height,
    })),
  };
}

export function createShapeFromDrag(
  kind: VectorShapeKind,
  start: Point2D,
  rawEnd: Point2D,
  shiftKey: boolean,
  color: string,
  strokeWidth: number,
  lineStyle: VectorLineStyle
): WorksheetVectorObject | null {
  const end = constrainShapeEndPoint(kind, start, rawEnd, shiftKey);
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  if (kind === 'curve') {
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    return createCurveVectorObject(start, mid, end, color, strokeWidth, lineStyle);
  }

  if (kind === 'line' || kind === 'arrow') {
    const len = Math.hypot(dx, dy);
    if (len < 3) return null;
    return {
      id: createVectorId(),
      kind,
      cx: (start.x + end.x) / 2,
      cy: (start.y + end.y) / 2,
      width: len,
      height: Math.max(24, strokeWidth * 2.4),
      rotation: Math.atan2(dy, dx),
      color,
      strokeWidth,
      lineStyle,
    };
  }

  if (kind === 'half-circle') {
    const diameter = Math.hypot(dx, dy);
    if (diameter < 6) return null;
    const radius = diameter / 2;
    const angle = Math.atan2(dy, dx);
    const mx = (start.x + end.x) / 2;
    const my = (start.y + end.y) / 2;
    const cx = mx + (radius / 2) * Math.sin(angle);
    const cy = my - (radius / 2) * Math.cos(angle);
    return {
      id: createVectorId(),
      kind: 'half-circle',
      cx,
      cy,
      width: diameter,
      height: radius,
      rotation: angle,
      color,
      strokeWidth,
      lineStyle,
    };
  }

  const w = Math.abs(dx);
  const h = Math.abs(dy);
  if (w < 3 && h < 3) return null;

  return {
    id: createVectorId(),
    kind,
    cx: (start.x + end.x) / 2,
    cy: (start.y + end.y) / 2,
    width: Math.max(4, w),
    height: Math.max(4, h),
    rotation: 0,
    color,
    strokeWidth,
    lineStyle,
  };
}

export function isClosedFillableKind(kind: VectorObjectKind): boolean {
  return (
    kind === 'rectangle' ||
    kind === 'rounded-rectangle' ||
    kind === 'circle' ||
    kind === 'half-circle' ||
    kind === 'polygon' ||
    kind === 'triangle' ||
    kind === 'right-triangle' ||
    kind === 'diamond' ||
    kind === 'pentagon' ||
    kind === 'hexagon' ||
    kind === 'arrow-right' ||
    kind === 'arrow-left' ||
    kind === 'arrow-up' ||
    kind === 'arrow-down' ||
    kind === 'star-4' ||
    kind === 'star-5' ||
    kind === 'star-6' ||
    kind === 'callout-rect' ||
    kind === 'callout-oval' ||
    kind === 'callout-cloud' ||
    kind === 'heart' ||
    kind === 'lightning'
  );
}

function traceRegularPolygon(
  ctx: CanvasRenderingContext2D,
  sides: number,
  rx: number,
  ry: number,
  startAngle = -Math.PI / 2
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i * Math.PI * 2) / sides;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function traceStarPolygon(
  ctx: CanvasRenderingContext2D,
  points: number,
  rx: number,
  ry: number,
  innerRatio: number
) {
  ctx.beginPath();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const rScale = i % 2 === 0 ? 1 : innerRatio;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = Math.cos(a) * rx * rScale;
    const y = Math.sin(a) * ry * rScale;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function tracePointsPath(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  hw: number,
  hh: number
) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0] * hw;
    const y = pts[i][1] * hh;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Traces the exact closed path for any fillable vector shape centered at (0, 0).
 * Used identically for Paint Bucket fills, crisp strokes, and pixel-exact hit-testing.
 * Note: For 'callout-cloud', this traces the main cloud body; call drawCloudBubbles for the 2 trailing thought dots.
 */
function traceClosedShapePath(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject,
  closeHalfCircle = true
) {
  const w = Math.max(2, obj.width);
  const h = Math.max(2, obj.height);
  const hw = w / 2;
  const hh = h / 2;

  switch (obj.kind) {
    case 'circle':
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1, hw), Math.max(1, hh), 0, 0, Math.PI * 2);
      ctx.closePath();
      return;

    case 'half-circle':
      ctx.beginPath();
      ctx.ellipse(0, hh, Math.max(1, hw), Math.max(1, h), 0, Math.PI, 0, false);
      if (closeHalfCircle) ctx.closePath();
      return;

    case 'rectangle':
      ctx.beginPath();
      ctx.rect(-hw, -hh, w, h);
      return;

    case 'rounded-rectangle': {
      const r = Math.min(hw, hh) * 0.36;
      ctx.beginPath();
      ctx.moveTo(-hw + r, -hh);
      ctx.lineTo(hw - r, -hh);
      ctx.arcTo(hw, -hh, hw, -hh + r, r);
      ctx.lineTo(hw, hh - r);
      ctx.arcTo(hw, hh, hw - r, hh, r);
      ctx.lineTo(-hw + r, hh);
      ctx.arcTo(-hw, hh, -hw, hh - r, r);
      ctx.lineTo(-hw, -hh + r);
      ctx.arcTo(-hw, -hh, -hw + r, -hh, r);
      ctx.closePath();
      return;
    }

    case 'polygon': {
      const pts = obj.polygonPoints || [];
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = pts[i].x * w;
        const py = pts[i].y * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      return;
    }

    case 'triangle':
      tracePointsPath(
        ctx,
        [
          [0, -1],
          [1, 1],
          [-1, 1],
        ],
        hw,
        hh
      );
      return;

    case 'right-triangle':
      tracePointsPath(
        ctx,
        [
          [-1, -1],
          [1, 1],
          [-1, 1],
        ],
        hw,
        hh
      );
      return;

    case 'diamond':
      tracePointsPath(
        ctx,
        [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ],
        hw,
        hh
      );
      return;

    case 'pentagon':
      traceRegularPolygon(ctx, 5, hw, hh, -Math.PI / 2);
      return;

    case 'hexagon':
      traceRegularPolygon(ctx, 6, hw, hh, -Math.PI / 2);
      return;

    case 'arrow-right':
      tracePointsPath(
        ctx,
        [
          [-1, -0.45],
          [0, -0.45],
          [0, -1],
          [1, 0],
          [0, 1],
          [0, 0.45],
          [-1, 0.45],
        ],
        hw,
        hh
      );
      return;

    case 'arrow-left':
      tracePointsPath(
        ctx,
        [
          [1, -0.45],
          [0, -0.45],
          [0, -1],
          [-1, 0],
          [0, 1],
          [0, 0.45],
          [1, 0.45],
        ],
        hw,
        hh
      );
      return;

    case 'arrow-up':
      tracePointsPath(
        ctx,
        [
          [0, -1],
          [1, 0],
          [0.45, 0],
          [0.45, 1],
          [-0.45, 1],
          [-0.45, 0],
          [-1, 0],
        ],
        hw,
        hh
      );
      return;

    case 'arrow-down':
      tracePointsPath(
        ctx,
        [
          [0, 1],
          [1, 0],
          [0.45, 0],
          [0.45, -1],
          [-0.45, -1],
          [-0.45, 0],
          [-1, 0],
        ],
        hw,
        hh
      );
      return;

    case 'star-4':
      traceStarPolygon(ctx, 4, hw, hh, 0.36);
      return;

    case 'star-5':
      traceStarPolygon(ctx, 5, hw, hh, 0.4);
      return;

    case 'star-6':
      traceStarPolygon(ctx, 6, hw, hh, 0.5);
      return;

    case 'callout-rect': {
      const bodyBottom = hh * 0.52;
      const bodyH = bodyBottom - -hh;
      const r = Math.min(hw, bodyH / 2) * 0.34;
      ctx.beginPath();
      ctx.moveTo(-hw + r, -hh);
      ctx.lineTo(hw - r, -hh);
      ctx.arcTo(hw, -hh, hw, -hh + r, r);
      ctx.lineTo(hw, bodyBottom - r);
      ctx.arcTo(hw, bodyBottom, hw - r, bodyBottom, r);
      // Bottom speech tail on lower-left
      ctx.lineTo(-hw * 0.06, bodyBottom);
      ctx.lineTo(-hw * 0.54, hh);
      ctx.lineTo(-hw * 0.38, bodyBottom);
      ctx.lineTo(-hw + r, bodyBottom);
      ctx.arcTo(-hw, bodyBottom, -hw, bodyBottom - r, r);
      ctx.lineTo(-hw, -hh + r);
      ctx.arcTo(-hw, -hh, -hw + r, -hh, r);
      ctx.closePath();
      return;
    }

    case 'callout-oval': {
      const cy = -hh * 0.16;
      const rx = Math.max(1, hw);
      const ry = Math.max(1, hh * 0.72);
      const aStart = Math.PI * 0.76;
      const aEnd = Math.PI * 0.58;
      ctx.beginPath();
      ctx.ellipse(0, cy, rx, ry, 0, aStart, aEnd + Math.PI * 2, false);
      ctx.lineTo(-hw * 0.6, hh);
      ctx.closePath();
      return;
    }

    case 'callout-cloud': {
      // Classic scalloped MS Paint cloud thought bubble (upper 74% of bounding box)
      ctx.beginPath();
      ctx.moveTo(-0.56 * hw, 0.46 * hh);
      ctx.bezierCurveTo(-1.05 * hw, 0.48 * hh, -1.06 * hw, -0.18 * hh, -0.68 * hw, -0.32 * hh);
      ctx.bezierCurveTo(-0.76 * hw, -0.84 * hh, -0.22 * hw, -1.02 * hh, 0.02 * hw, -0.78 * hh);
      ctx.bezierCurveTo(0.28 * hw, -1.06 * hh, 0.84 * hw, -0.84 * hh, 0.74 * hw, -0.32 * hh);
      ctx.bezierCurveTo(1.08 * hw, -0.18 * hh, 1.04 * hw, 0.46 * hh, 0.54 * hw, 0.46 * hh);
      ctx.bezierCurveTo(0.38 * hw, 0.68 * hh, -0.02 * hw, 0.66 * hh, -0.12 * hw, 0.5 * hh);
      ctx.bezierCurveTo(-0.28 * hw, 0.66 * hh, -0.52 * hw, 0.62 * hh, -0.56 * hw, 0.46 * hh);
      ctx.closePath();
      return;
    }

    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, hh);
      ctx.bezierCurveTo(-hw * 1.12, hh * 0.34, -hw * 1.12, -hh * 0.76, -hw * 0.48, -hh * 0.96);
      ctx.bezierCurveTo(-hw * 0.14, -hh * 1.06, 0, -hh * 0.64, 0, -hh * 0.42);
      ctx.bezierCurveTo(0, -hh * 0.64, hw * 0.14, -hh * 1.06, hw * 0.48, -hh * 0.96);
      ctx.bezierCurveTo(hw * 1.12, -hh * 0.76, hw * 1.12, hh * 0.34, 0, hh);
      ctx.closePath();
      return;

    case 'lightning':
      tracePointsPath(
        ctx,
        [
          [-0.08, -1],
          [0.56, -1],
          [0.06, -0.14],
          [0.64, -0.14],
          [-0.44, 1],
          [-0.08, 0.08],
          [-0.62, 0.08],
        ],
        hw,
        hh
      );
      return;

    default:
      ctx.beginPath();
  }
}

function drawCloudThoughtBubbles(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject,
  mode: 'fill' | 'stroke'
) {
  const hw = Math.max(1, obj.width / 2);
  const hh = Math.max(1, obj.height / 2);
  const dots: Array<[number, number, number, number]> = [
    [-0.4 * hw, 0.74 * hh, Math.max(2, hw * 0.13), Math.max(2, hh * 0.1)],
    [-0.64 * hw, 0.92 * hh, Math.max(1.5, hw * 0.08), Math.max(1.5, hh * 0.065)],
  ];
  for (const [cx, cy, rx, ry] of dots) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    if (mode === 'fill') ctx.fill();
    else ctx.stroke();
  }
}

/**
 * Draws ONLY the attached interior fill(s) of a vector shape or merged group.
 * Rendered strictly underneath strokes so strokes cover the fill edge cleanly with zero gap
 * and so stroke trim erasures never punch holes into the shape's fill.
 */
function drawVectorFillsPass(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject
) {
  ctx.save();
  ctx.translate(obj.cx, obj.cy);
  ctx.rotate(obj.rotation);

  if (obj.kind === 'group' && obj.children) {
    for (let i = 0; i < obj.children.length; i++) {
      drawVectorFillsPass(ctx, obj.children[i]);
    }
    ctx.restore();
    return;
  }

  if ((obj.fillGradient || obj.fill) && isClosedFillableKind(obj.kind)) {
    if (obj.fillGradient) {
      const halfW = Math.max(1, obj.width / 2);
      const halfH = Math.max(1, obj.height / 2);
      const stops = getGradientStops(obj.fillGradient);
      let canvasGrad: CanvasGradient;
      if (obj.fillGradient.direction === 'horizontal') {
        canvasGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
      } else if (obj.fillGradient.direction === 'diagonal') {
        canvasGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
      } else if (obj.fillGradient.direction === 'radial') {
        const radius = Math.max(1, Math.hypot(halfW, halfH));
        canvasGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      } else {
        canvasGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
      }
      const denom = Math.max(1, stops.length - 1);
      stops.forEach((stopColor, idx) => {
        canvasGrad.addColorStop(idx / denom, stopColor);
      });
      ctx.fillStyle = canvasGrad;
    } else if (obj.fill) {
      ctx.fillStyle = obj.fill;
    }
    ctx.setLineDash([]);
    traceClosedShapePath(ctx, obj, true);
    ctx.fill();
    if (obj.kind === 'callout-cloud') {
      drawCloudThoughtBubbles(ctx, obj, 'fill');
    }
  }

  ctx.restore();
}

/**
 * Draws the object's unrotated stroke / text / stamp geometry centered at (0, 0) onto ctx.
 * Does NOT draw interior shape fills (drawn beforehand by drawVectorFillsPass).
 */
function drawRawStrokeGeometry(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject
) {
  ctx.strokeStyle = obj.color;
  ctx.fillStyle = obj.color;
  ctx.lineWidth = obj.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const w = obj.width;
  const h = obj.height;

  if (obj.kind === 'group' && obj.children) {
    for (let i = 0; i < obj.children.length; i++) {
      drawVectorStrokesPass(ctx, obj.children[i]);
    }
    return;
  }

  if (obj.kind === 'line' || obj.kind === 'arrow') {
    ctx.setLineDash(getVectorLineDash(obj.lineStyle, obj.strokeWidth));
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(w / 2, 0);
    ctx.stroke();

    if (obj.kind === 'arrow' && w > 6) {
      const headLen = Math.min(w * 0.48, Math.max(14, obj.strokeWidth * 2.4));
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2 - headLen * Math.cos(Math.PI / 6), -headLen * Math.sin(Math.PI / 6));
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2 - headLen * Math.cos(Math.PI / 6), headLen * Math.sin(Math.PI / 6));
      ctx.stroke();
    }
  } else if (obj.kind === 'curve' && obj.curvePoints) {
    const [p0, ctrl, p1] = obj.curvePoints;
    ctx.setLineDash(getVectorLineDash(obj.lineStyle, obj.strokeWidth));
    ctx.beginPath();
    ctx.moveTo(p0.x * w, p0.y * h);
    ctx.quadraticCurveTo(ctrl.x * w, ctrl.y * h, p1.x * w, p1.y * h);
    ctx.stroke();
  } else if (isClosedFillableKind(obj.kind)) {
    ctx.setLineDash(getVectorLineDash(obj.lineStyle, obj.strokeWidth));
    traceClosedShapePath(ctx, obj, false);
    ctx.stroke();
    if (obj.kind === 'callout-cloud') {
      drawCloudThoughtBubbles(ctx, obj, 'stroke');
    }
  } else if (obj.kind === 'text' && obj.text) {
    const fontSize = obj.fontSize || 32;
    const lines = obj.text.split('\n');
    const lineHeight = fontSize * 1.24;
    const startY = -((lines.length - 1) * lineHeight) / 2;
    ctx.setLineDash([]);
    ctx.font = `800 ${fontSize}px ${TEXT_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, fontSize * 0.14);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < lines.length; i++) {
      const y = startY + i * lineHeight;
      ctx.strokeText(lines[i], 0, y);
      ctx.fillText(lines[i], 0, y);
    }
  } else if (obj.kind === 'stamp') {
    ctx.setLineDash([]);
    const minSide = Math.min(w, h);
    if (obj.stampKind === 'check') {
      ctx.lineWidth = Math.max(5, minSide * 0.16);
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, h * 0.02);
      ctx.lineTo(-w * 0.1, h * 0.34);
      ctx.lineTo(w * 0.42, -h * 0.34);
      ctx.stroke();
    } else if (obj.stampKind === 'cross') {
      ctx.lineWidth = Math.max(5, minSide * 0.16);
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -h * 0.34);
      ctx.lineTo(w * 0.34, h * 0.34);
      ctx.moveTo(w * 0.34, -h * 0.34);
      ctx.lineTo(-w * 0.34, h * 0.34);
      ctx.stroke();
    } else if (obj.stampKind === 'star') {
      const outerR = minSide * 0.46;
      const innerR = outerR * 0.43;
      const points = 5;
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = -Math.PI / 2 + (i * Math.PI) / points;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = Math.max(2, minSide * 0.05);
      ctx.stroke();
    } else if (obj.stampKind === 'heart') {
      const hw = w * 0.44;
      const hh = h * 0.44;
      ctx.beginPath();
      ctx.moveTo(0, hh * 0.92);
      ctx.bezierCurveTo(-hw * 1.15, hh * 0.28, -hw * 1.12, -hh * 0.72, -hw * 0.44, -hh * 0.82);
      ctx.bezierCurveTo(-hw * 0.08, -hh * 0.88, 0, -hh * 0.48, 0, -hh * 0.34);
      ctx.bezierCurveTo(0, -hh * 0.48, hw * 0.08, -hh * 0.88, hw * 0.44, -hh * 0.82);
      ctx.bezierCurveTo(hw * 1.12, -hh * 0.72, hw * 1.15, hh * 0.28, 0, hh * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = Math.max(2, minSide * 0.05);
      ctx.stroke();
    } else if (obj.stampKind === 'smiley') {
      const r = minSide * 0.44;
      ctx.save();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.lineWidth = Math.max(3, minSide * 0.085);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Eyes
      const eyeR = Math.max(2.2, r * 0.12);
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.16, eyeR, 0, Math.PI * 2);
      ctx.arc(r * 0.32, -r * 0.16, eyeR, 0, Math.PI * 2);
      ctx.fill();

      // Warm smile arc
      ctx.lineWidth = Math.max(2.8, minSide * 0.075);
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.46, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (obj.stampKind === 'sun') {
      const coreR = minSide * 0.24;
      const rayInner = minSide * 0.31;
      const rayOuter = minSide * 0.46;
      const rayCount = 10;

      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = Math.max(2.5, minSide * 0.06);
      ctx.stroke();

      ctx.lineWidth = Math.max(3, minSide * 0.075);
      ctx.beginPath();
      for (let i = 0; i < rayCount; i++) {
        const angle = (i * Math.PI * 2) / rayCount;
        ctx.moveTo(Math.cos(angle) * rayInner, Math.sin(angle) * rayInner);
        ctx.lineTo(Math.cos(angle) * rayOuter, Math.sin(angle) * rayOuter);
      }
      ctx.stroke();
    }
  }
}

function drawVectorStrokesPass(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject
) {
  const hasErase = Boolean(obj.eraseStrokes && obj.eraseStrokes.length > 0);

  if (!hasErase || typeof document === 'undefined') {
    ctx.save();
    ctx.translate(obj.cx, obj.cy);
    ctx.rotate(obj.rotation);
    drawRawStrokeGeometry(ctx, obj);
    ctx.restore();
    return;
  }

  // Render strokes onto a local offscreen scratch canvas so destination-out trim strokes
  // erase strictly the lines of this shape or merged group (never touching fills or background)
  const pad = Math.max(48, obj.strokeWidth * 3 + 24);
  const halfSpan = Math.min(1400, Math.ceil(Math.hypot(obj.width / 2, obj.height / 2) + pad));
  const size = halfSpan * 2;

  const scratch = document.createElement('canvas');
  scratch.width = size;
  scratch.height = size;
  const sCtx = scratch.getContext('2d');
  if (!sCtx) {
    ctx.save();
    ctx.translate(obj.cx, obj.cy);
    ctx.rotate(obj.rotation);
    drawRawStrokeGeometry(ctx, obj);
    ctx.restore();
    return;
  }

  sCtx.save();
  sCtx.translate(halfSpan, halfSpan);
  drawRawStrokeGeometry(sCtx, obj);

  sCtx.globalCompositeOperation = 'destination-out';
  sCtx.strokeStyle = '#000000';
  sCtx.fillStyle = '#000000';
  sCtx.lineCap = 'round';
  sCtx.lineJoin = 'round';
  sCtx.setLineDash([]);

  const minDim = Math.max(1, Math.min(obj.width, obj.height));
  for (const stroke of obj.eraseStrokes!) {
    const r = Math.max(2, stroke.radiusNorm * minDim);
    const pts = stroke.points;
    if (pts.length === 0) continue;
    if (pts.length === 1) {
      sCtx.beginPath();
      sCtx.arc(pts[0].x * obj.width, pts[0].y * obj.height, r, 0, Math.PI * 2);
      sCtx.fill();
    } else {
      sCtx.lineWidth = r * 2;
      sCtx.beginPath();
      sCtx.moveTo(pts[0].x * obj.width, pts[0].y * obj.height);
      for (let i = 1; i < pts.length; i++) {
        sCtx.lineTo(pts[i].x * obj.width, pts[i].y * obj.height);
      }
      sCtx.stroke();
    }
  }
  sCtx.restore();

  ctx.save();
  ctx.translate(obj.cx, obj.cy);
  ctx.rotate(obj.rotation);
  ctx.drawImage(scratch, -halfSpan, -halfSpan);
  ctx.restore();
}

export function drawWorksheetVectorObject(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject
) {
  // Pass 1: Attached vector fills (underneath strokes for zero anti-aliasing border gap)
  drawVectorFillsPass(ctx, obj);
  // Pass 2: Crisp vector strokes / text / stamps (with non-destructive trim erasures)
  drawVectorStrokesPass(ctx, obj);
}

/**
 * Exact interior geometric hit-test for ALL closed fillable shapes (including Stars,
 * Arrows, Callouts, Heart, Lightning, and custom Polygons) using native Canvas path testing.
 */
function isPointInsideClosedShape(pt: Point2D, obj: WorksheetVectorObject): boolean {
  if (!isClosedFillableKind(obj.kind)) return false;
  const local = worldToLocal(pt, obj);
  const hw = Math.max(1, obj.width / 2);
  const hh = Math.max(1, obj.height / 2);

  if (Math.abs(local.x) > hw + 2 || Math.abs(local.y) > hh + 2) {
    return false;
  }

  const ctx = getMeasureContext();
  if (ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    traceClosedShapePath(ctx, obj, true);
    const inside = ctx.isPointInPath(local.x, local.y);
    ctx.restore();
    return inside;
  }

  return Math.abs(local.x) <= hw && Math.abs(local.y) <= hh;
}

function getStrokeBoundsInParent(
  stroke: VectorEraseStroke,
  parentW: number,
  parentH: number
): WorldBounds | null {
  if (stroke.points.length === 0) return null;
  const r = Math.max(4, stroke.radiusNorm * Math.max(1, Math.min(parentW, parentH)));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of stroke.points) {
    const px = p.x * parentW;
    const py = p.y * parentH;
    if (px - r < minX) minX = px - r;
    if (py - r < minY) minY = py - r;
    if (px + r > maxX) maxX = px + r;
    if (py + r > maxY) maxY = py + r;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

function boundsOverlap(a: WorldBounds, b: WorldBounds, pad = 4): boolean {
  return (
    a.maxX + pad >= b.minX &&
    a.minX - pad <= b.maxX &&
    a.maxY + pad >= b.minY &&
    a.minY - pad <= b.maxY
  );
}

export interface FillVectorOptions {
  /** Block Paint Bucket fills on all vector shapes globally. */
  lockShapeFills?: boolean;
  /** Block overwriting vector shapes that already have a non-white fill color. */
  lockColoredAreas?: boolean;
}

export type VectorFillLockReason = 'shape-locked' | 'color-locked';

export function isClosedFillableObject(obj: WorksheetVectorObject): boolean {
  if (obj.kind === 'group') {
    return Boolean(obj.children && obj.children.some((c) => isClosedFillableObject(c)));
  }
  return isClosedFillableKind(obj.kind);
}

function hasColoredFill(fill?: string, fillGradient?: GradientFillConfig): boolean {
  if (fillGradient) return true;
  if (!fill) return false;
  const lower = fill.trim().toLowerCase();
  return lower !== '' && lower !== 'transparent' && lower !== '#ffffff' && lower !== '#fff';
}

function sameGradientFill(a?: GradientFillConfig, b?: GradientFillConfig): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  if (a.direction !== b.direction) return false;
  if (a.color1.toLowerCase() !== b.color1.toLowerCase()) return false;
  if (a.color2.toLowerCase() !== b.color2.toLowerCase()) return false;
  const aMid = a.midStops || [];
  const bMid = b.midStops || [];
  if (aMid.length !== bMid.length) return false;
  return aMid.every((c, idx) => c.toLowerCase() === bMid[idx].toLowerCase());
}

function fillGroupRecursively(
  group: WorksheetVectorObject,
  ptInParent: Point2D,
  fillHex: string,
  options?: FillVectorOptions,
  fillGradient?: GradientFillConfig
): {
  next: WorksheetVectorObject;
  hit: boolean;
  changed: boolean;
  lockedReason?: VectorFillLockReason;
  lockedObjectId?: string;
} {
  if (!group.children || group.children.length === 0) {
    return { next: group, hit: false, changed: false };
  }
  const localPt = worldToLocal(ptInParent, group);

  // Check topmost child first
  for (let i = group.children.length - 1; i >= 0; i--) {
    const child = group.children[i];
    if (child.kind === 'group') {
      const sub = fillGroupRecursively(child, localPt, fillHex, options, fillGradient);
      if (sub.hit) {
        if (options?.lockShapeFills || group.fillLocked) {
          return {
            next: group,
            hit: true,
            changed: false,
            lockedReason: 'shape-locked',
            lockedObjectId: group.id,
          };
        }
        if (sub.lockedReason) {
          return {
            next: group,
            hit: true,
            changed: false,
            lockedReason: sub.lockedReason,
            lockedObjectId: sub.lockedObjectId || group.id,
          };
        }
        if (!sub.changed) return { next: group, hit: true, changed: false };
        const nextChildren = group.children.map((c, idx) => (idx === i ? sub.next : c));
        return { next: { ...group, children: nextChildren }, hit: true, changed: true };
      }
      continue;
    }

    if (isPointInsideClosedShape(localPt, child)) {
      if (options?.lockShapeFills || group.fillLocked || child.fillLocked) {
        return {
          next: group,
          hit: true,
          changed: false,
          lockedReason: 'shape-locked',
          lockedObjectId: group.id,
        };
      }

      // Determine if this child shares a trimmed interior seam with sibling shapes in the merged group
      const connectedIndices = new Set<number>([i]);
      const strokes = group.eraseStrokes || [];
      if (strokes.length > 0) {
        const strokeBoxes = strokes
          .map((s) => getStrokeBoundsInParent(s, group.width, group.height))
          .filter((b): b is WorldBounds => b !== null);
        const childBoxes = group.children.map((c) => getObjectWorldBounds(c));

        // Expand across any closed sibling shapes bridged by the same trim stroke(s)
        let grew = true;
        while (grew) {
          grew = false;
          for (const sb of strokeBoxes) {
            let touchesConnected = false;
            for (const ci of connectedIndices) {
              if (boundsOverlap(childBoxes[ci], sb, Math.max(6, group.children[ci].strokeWidth))) {
                touchesConnected = true;
                break;
              }
            }
            if (!touchesConnected) continue;
            for (let j = 0; j < group.children.length; j++) {
              if (connectedIndices.has(j)) continue;
              if (!isClosedFillableKind(group.children[j].kind)) continue;
              if (boundsOverlap(childBoxes[j], sb, Math.max(6, group.children[j].strokeWidth))) {
                connectedIndices.add(j);
                grew = true;
              }
            }
          }
        }
      }

      if (options?.lockColoredAreas) {
        for (const idx of connectedIndices) {
          if (hasColoredFill(group.children[idx].fill, group.children[idx].fillGradient)) {
            return {
              next: group,
              hit: true,
              changed: false,
              lockedReason: 'color-locked',
            };
          }
        }
      }

      const normalizedFill =
        fillGradient || !fillHex || fillHex === 'transparent' ? undefined : fillHex;
      const clonedGrad = fillGradient
        ? {
            ...fillGradient,
            midStops: fillGradient.midStops ? [...fillGradient.midStops] : undefined,
          }
        : undefined;
      let changed = false;
      const nextChildren = group.children.map((c, idx) => {
        if (!connectedIndices.has(idx)) return c;
        if (c.fillLocked) return c;
        const sameSolid = (c.fill || '').toLowerCase() === (normalizedFill || '').toLowerCase();
        const sameGrad = sameGradientFill(c.fillGradient, clonedGrad);
        if (sameSolid && sameGrad) return c;
        changed = true;
        return { ...c, fill: normalizedFill, fillGradient: clonedGrad };
      });

      return {
        next: changed ? { ...group, children: nextChildren } : group,
        hit: true,
        changed,
      };
    }
  }

  return { next: group, hit: false, changed: false };
}

/**
 * Hit-tests the topmost closed vector shape (or merged group) at the Paint Bucket click point
 * and applies fillHex or fillGradient directly onto that vector shape's own fill property
 * (or clears it when 'transparent').
 * Returns { hit: true } whenever a closed vector shape was clicked (preventing raster bleed underneath).
 */
export function fillVectorAtPoint(
  objects: WorksheetVectorObject[],
  pt: Point2D,
  fillHex: string,
  options?: FillVectorOptions,
  fillGradient?: GradientFillConfig
): {
  nextObjects: WorksheetVectorObject[];
  hit: boolean;
  changed: boolean;
  lockedReason?: VectorFillLockReason;
  lockedObjectId?: string;
} {
  const normalizedFill =
    fillGradient || !fillHex || fillHex === 'transparent' ? undefined : fillHex;
  const clonedGrad = fillGradient
    ? {
        ...fillGradient,
        midStops: fillGradient.midStops ? [...fillGradient.midStops] : undefined,
      }
    : undefined;

  for (let i = objects.length - 1; i >= 0; i--) {
    const obj = objects[i];

    if (obj.kind === 'group') {
      const res = fillGroupRecursively(obj, pt, normalizedFill || '', options, clonedGrad);
      if (res.hit) {
        if (res.lockedReason) {
          return {
            nextObjects: objects,
            hit: true,
            changed: false,
            lockedReason: res.lockedReason,
            lockedObjectId: res.lockedObjectId || obj.id,
          };
        }
        if (!res.changed) return { nextObjects: objects, hit: true, changed: false };
        const nextObjects = objects.map((o, idx) => (idx === i ? res.next : o));
        return { nextObjects, hit: true, changed: true };
      }
      continue;
    }

    if (isPointInsideClosedShape(pt, obj)) {
      if (options?.lockShapeFills || obj.fillLocked) {
        return {
          nextObjects: objects,
          hit: true,
          changed: false,
          lockedReason: 'shape-locked',
          lockedObjectId: obj.id,
        };
      }
      if (options?.lockColoredAreas && hasColoredFill(obj.fill, obj.fillGradient)) {
        return {
          nextObjects: objects,
          hit: true,
          changed: false,
          lockedReason: 'color-locked',
        };
      }
      const sameSolid = (obj.fill || '').toLowerCase() === (normalizedFill || '').toLowerCase();
      const sameGrad = sameGradientFill(obj.fillGradient, clonedGrad);
      if (sameSolid && sameGrad) {
        return { nextObjects: objects, hit: true, changed: false };
      }
      const nextObjects = objects.map((o, idx) =>
        idx === i ? { ...o, fill: normalizedFill, fillGradient: clonedGrad } : o
      );
      return { nextObjects, hit: true, changed: true };
    }
  }

  return { nextObjects: objects, hit: false, changed: false };
}

function drawVectorClipShape(ctx: CanvasRenderingContext2D, obj: WorksheetVectorObject): void {
  ctx.save();
  ctx.translate(obj.cx, obj.cy);
  ctx.rotate(obj.rotation);
  if (obj.kind === 'group' && obj.children) {
    for (const child of obj.children) {
      drawVectorClipShape(ctx, child);
    }
  } else if (isClosedFillableKind(obj.kind)) {
    traceClosedShapePath(ctx, obj, true);
    ctx.fillStyle = '#000000';
    ctx.fill();
    if (obj.kind === 'callout-cloud') {
      drawCloudThoughtBubbles(ctx, obj, 'fill');
    }
  }
  ctx.restore();
}

function findHitClosedGroupChild(
  group: WorksheetVectorObject,
  ptInParent: Point2D
): boolean {
  if (!group.children || group.children.length === 0) return false;
  const localPt = worldToLocal(ptInParent, group);
  for (let i = group.children.length - 1; i >= 0; i--) {
    const child = group.children[i];
    if (child.kind === 'group') {
      if (findHitClosedGroupChild(child, localPt)) return true;
    } else if (isPointInsideClosedShape(localPt, child)) {
      return true;
    }
  }
  return false;
}

/**
 * If `pt` lies inside a closed vector shape (or merged shape group), returns a clipping mask
 * canvas filled cleanly with that shape's boundary so "Stay Inside Lines" brush strokes
 * paint strictly inside the shape without bleeding outside its border.
 */
export function buildVectorRegionMaskCanvas(
  objects: WorksheetVectorObject[],
  pt: Point2D,
  width: number,
  height: number
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || objects.length === 0) return null;

  for (let i = objects.length - 1; i >= 0; i--) {
    const obj = objects[i];
    const hit =
      obj.kind === 'group'
        ? findHitClosedGroupChild(obj, pt)
        : isPointInsideClosedShape(pt, obj);
    if (!hit) continue;

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = width;
    maskCanvas.height = height;
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return null;
    drawVectorClipShape(ctx, obj);
    return maskCanvas;
  }

  return null;
}

/**
 * Renders worksheet vector strokes onto a clean alpha mask so Paint Bucket
 * flood-fill on the raster canvas respects open vector shapes (lines/arcs) as barriers.
 */
export function buildVectorBarrierMask(
  objects: WorksheetVectorObject[],
  width: number,
  height: number
): Uint8Array | null {
  if (objects.length === 0 || typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  for (let i = 0; i < objects.length; i++) {
    drawVectorStrokesPass(ctx, objects[i]);
  }
  const imgData = ctx.getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    mask[i] = imgData[i * 4 + 3];
  }
  return mask;
}

/**
 * Applies a trim / line-eraser stroke (in canvas world coordinates) to any
 * worksheet shapes whose bounding boxes intersect the stroke.
 */
export function applyTrimStrokeToObjects(
  objects: WorksheetVectorObject[],
  worldPoints: Point2D[],
  eraserRadius: number
): { nextObjects: WorksheetVectorObject[]; touched: boolean } {
  if (worldPoints.length === 0) return { nextObjects: objects, touched: false };

  let sMinX = Infinity;
  let sMinY = Infinity;
  let sMaxX = -Infinity;
  let sMaxY = -Infinity;
  for (const p of worldPoints) {
    if (p.x < sMinX) sMinX = p.x;
    if (p.y < sMinY) sMinY = p.y;
    if (p.x > sMaxX) sMaxX = p.x;
    if (p.y > sMaxY) sMaxY = p.y;
  }
  const strokePad = eraserRadius + 10;
  sMinX -= strokePad;
  sMinY -= strokePad;
  sMaxX += strokePad;
  sMaxY += strokePad;

  let touched = false;
  const nextObjects = objects.map((obj) => {
    const b = getObjectWorldBounds(obj);
    const objPad = Math.max(12, obj.strokeWidth);
    const overlaps =
      b.maxX + objPad >= sMinX &&
      b.minX - objPad <= sMaxX &&
      b.maxY + objPad >= sMinY &&
      b.minY - objPad <= sMaxY;

    if (!overlaps) return obj;

    touched = true;
    const safeW = Math.max(1, obj.width);
    const safeH = Math.max(1, obj.height);
    const minDim = Math.max(1, Math.min(safeW, safeH));
    const normPts = worldPoints.map((pt) => {
      const local = worldToLocal(pt, obj);
      return { x: local.x / safeW, y: local.y / safeH };
    });

    const newStroke: VectorEraseStroke = {
      points: normPts,
      radiusNorm: eraserRadius / minDim,
    };

    return {
      ...obj,
      eraseStrokes: [...(obj.eraseStrokes || []), newStroke],
    };
  });

  return { nextObjects, touched };
}

/**
 * Merges 2+ selected vector objects into a single movable/resizable/trimmable group object,
 * preserving each child's exact position, rotation, stroke style, and prior trim erasures.
 */
export function mergeVectorObjects(
  objects: WorksheetVectorObject[],
  selectedIds: string[]
): { nextObjects: WorksheetVectorObject[]; mergedId: string } | null {
  const selSet = new Set(selectedIds);
  const selectedItems = objects.filter((o) => selSet.has(o.id));
  if (selectedItems.length < 2) return null;

  const bounds = getCombinedWorldBounds(selectedItems);
  if (!bounds) return null;

  const children = selectedItems.map((item) => {
    const cloned = cloneVectorObject(item);
    cloned.cx = item.cx - bounds.cx;
    cloned.cy = item.cy - bounds.cy;
    return cloned;
  });

  const merged: WorksheetVectorObject = {
    id: createVectorId(),
    kind: 'group',
    cx: bounds.cx,
    cy: bounds.cy,
    width: Math.max(20, bounds.width),
    height: Math.max(20, bounds.height),
    rotation: 0,
    color: selectedItems[0].color,
    strokeWidth: selectedItems[0].strokeWidth,
    lineStyle: selectedItems[0].lineStyle,
    children,
  };

  // Insert merged group at the topmost selected item's z-index
  let lastIdx = -1;
  for (let i = 0; i < objects.length; i++) {
    if (selSet.has(objects[i].id)) lastIdx = i;
  }

  const nextObjects: WorksheetVectorObject[] = [];
  for (let i = 0; i < objects.length; i++) {
    if (!selSet.has(objects[i].id)) {
      nextObjects.push(objects[i]);
    }
    if (i === lastIdx) {
      nextObjects.push(merged);
    }
  }

  return { nextObjects, mergedId: merged.id };
}

/**
 * Unmerges 1+ selected merged group objects back into their individual child shapes,
 * preserving exact world coordinates, accumulated rotation, scale, fill lock, and any
 * group-level trim erasures, at each group's exact z-index.
 */
export function unmergeVectorObjects(
  objects: WorksheetVectorObject[],
  selectedIds: string[]
): { nextObjects: WorksheetVectorObject[]; unmergedIds: string[] } | null {
  const selSet = new Set(selectedIds);
  let didUnmerge = false;
  const nextObjects: WorksheetVectorObject[] = [];
  const nextSelectedIds: string[] = [];

  for (const obj of objects) {
    if (selSet.has(obj.id) && obj.kind === 'group' && obj.children && obj.children.length > 0) {
      didUnmerge = true;
      const groupBaseScale = Math.max(1, Math.min(obj.width, obj.height));
      const groupEraseStrokes = obj.eraseStrokes || [];

      for (const child of obj.children) {
        const extracted = cloneVectorObject(child);
        const worldPos = localToWorld({ x: child.cx, y: child.cy }, obj);
        extracted.cx = worldPos.x;
        extracted.cy = worldPos.y;
        extracted.rotation = child.rotation + obj.rotation;

        if (obj.fillLocked && extracted.fillLocked === undefined) {
          extracted.fillLocked = true;
        }

        // Project any group-level trim strokes into each extracted child's normalized local space
        if (groupEraseStrokes.length > 0) {
          const childW = Math.max(1, extracted.width);
          const childH = Math.max(1, extracted.height);
          const childBaseScale = Math.max(1, Math.min(childW, childH));
          const projected: VectorEraseStroke[] = groupEraseStrokes.map((stroke) => ({
            radiusNorm: (stroke.radiusNorm * groupBaseScale) / childBaseScale,
            points: stroke.points.map((p) => {
              const worldPt = localToWorld(
                { x: p.x * obj.width, y: p.y * obj.height },
                obj
              );
              const childLocal = worldToLocal(worldPt, extracted);
              return {
                x: childLocal.x / childW,
                y: childLocal.y / childH,
              };
            }),
          }));
          extracted.eraseStrokes = [...(extracted.eraseStrokes || []), ...projected];
        }

        nextObjects.push(extracted);
        nextSelectedIds.push(extracted.id);
      }
    } else {
      nextObjects.push(obj);
      if (selSet.has(obj.id)) {
        nextSelectedIds.push(obj.id);
      }
    }
  }

  if (!didUnmerge) return null;
  return { nextObjects, unmergedIds: nextSelectedIds };
}

function cloneWithFreshIds(item: WorksheetVectorObject): WorksheetVectorObject {
  const cloned = cloneVectorObject(item);
  const assignFreshIds = (node: WorksheetVectorObject): WorksheetVectorObject => ({
    ...node,
    id: createVectorId(),
    children: node.children ? node.children.map(assignFreshIds) : undefined,
  });
  return assignFreshIds(cloned);
}

/**
 * Duplicates 1+ selected vector objects (shapes, text labels, stamps, or merged groups),
 * preserving size, rotation, styling, children, and trim/eraser masks, offset slightly
 * (+20px X/Y by default, flipping inward if near the canvas edge).
 */
export function duplicateVectorObjects(
  objects: WorksheetVectorObject[],
  selectedIds: string[],
  canvasWidth: number,
  canvasHeight: number,
  offset = 20
): { nextObjects: WorksheetVectorObject[]; duplicatedIds: string[] } | null {
  const selSet = new Set(selectedIds);
  const selectedItems = objects.filter((o) => selSet.has(o.id));
  if (selectedItems.length === 0) return null;

  const combined = getCombinedWorldBounds(selectedItems);
  let dx = offset;
  let dy = offset;
  if (combined) {
    if (combined.maxX + dx > canvasWidth - 8) {
      dx = combined.minX - offset >= 8 ? -offset : Math.max(0, canvasWidth - 8 - combined.maxX);
    }
    if (combined.maxY + dy > canvasHeight - 8) {
      dy = combined.minY - offset >= 8 ? -offset : Math.max(0, canvasHeight - 8 - combined.maxY);
    }
  }

  const copies = selectedItems.map((item) => {
    const copy = cloneWithFreshIds(item);
    copy.cx += dx;
    copy.cy += dy;
    return copy;
  });

  return {
    nextObjects: [...objects, ...copies],
    duplicatedIds: copies.map((c) => c.id),
  };
}

/**
 * Computes light edge & center alignment snapping for moving shapes/groups
 * against nearby stationary shapes so kids can easily snap roofs onto walls.
 */
export function computeSnapAdjustment(
  movingBounds: WorldBounds,
  stationaryObjects: WorksheetVectorObject[],
  threshold = 10
): { dx: number; dy: number; guides: SnapGuideLines } {
  let bestDx = 0;
  let bestDistX = threshold + 1;
  let guideX: number | undefined;

  let bestDy = 0;
  let bestDistY = threshold + 1;
  let guideY: number | undefined;

  const movXs = [movingBounds.minX, movingBounds.cx, movingBounds.maxX];
  const movYs = [movingBounds.minY, movingBounds.cy, movingBounds.maxY];

  for (const other of stationaryObjects) {
    const ob = getObjectWorldBounds(other);
    const targetXs = [ob.minX, ob.cx, ob.maxX];
    const targetYs = [ob.minY, ob.cy, ob.maxY];

    for (const mx of movXs) {
      for (const tx of targetXs) {
        const diff = tx - mx;
        const abs = Math.abs(diff);
        if (abs < bestDistX) {
          bestDistX = abs;
          bestDx = diff;
          guideX = tx;
        }
      }
    }

    for (const my of movYs) {
      for (const ty of targetYs) {
        const diff = ty - my;
        const abs = Math.abs(diff);
        if (abs < bestDistY) {
          bestDistY = abs;
          bestDy = diff;
          guideY = ty;
        }
      }
    }
  }

  return {
    dx: bestDistX <= threshold ? bestDx : 0,
    dy: bestDistY <= threshold ? bestDy : 0,
    guides: {
      x: bestDistX <= threshold ? guideX : undefined,
      y: bestDistY <= threshold ? guideY : undefined,
    },
  };
}

export function getSelectionHandles(
  obj: WorksheetVectorObject
): Record<TransformHandleId, Point2D> {
  const hx = obj.width / 2 + SELECTION_PAD;
  const hy = obj.height / 2 + SELECTION_PAD;
  return {
    nw: localToWorld({ x: -hx, y: -hy }, obj),
    ne: localToWorld({ x: hx, y: -hy }, obj),
    se: localToWorld({ x: hx, y: hy }, obj),
    sw: localToWorld({ x: -hx, y: hy }, obj),
    rotate: localToWorld({ x: 0, y: -hy - ROTATE_HANDLE_OFFSET }, obj),
  };
}

export function getFloatingActionsAnchor(
  selectedObjects: WorksheetVectorObject[],
  canvasWidth: number,
  canvasHeight: number
): Point2D | null {
  if (selectedObjects.length === 0) return null;

  if (selectedObjects.length === 1) {
    const obj = selectedObjects[0];
    const hx = obj.width / 2 + SELECTION_PAD;
    const hy = obj.height / 2 + SELECTION_PAD;
    const candidate = localToWorld({ x: hx + 44, y: -hy - 16 }, obj);
    return {
      x: Math.max(52, Math.min(canvasWidth - 52, candidate.x)),
      y: Math.max(26, Math.min(canvasHeight - 26, candidate.y)),
    };
  }

  const bounds = getCombinedWorldBounds(selectedObjects);
  if (!bounds) return null;
  return {
    x: Math.max(92, Math.min(canvasWidth - 92, bounds.cx)),
    y: Math.max(28, Math.min(canvasHeight - 28, bounds.minY - 28)),
  };
}

export function hitTestSelectionHandle(
  pt: Point2D,
  obj: WorksheetVectorObject,
  hitRadius = 18
): TransformHandleId | null {
  const handles = getSelectionHandles(obj);
  const order: TransformHandleId[] = ['rotate', 'nw', 'ne', 'se', 'sw'];
  for (const id of order) {
    const h = handles[id];
    if (Math.hypot(pt.x - h.x, pt.y - h.y) <= hitRadius) {
      return id;
    }
  }
  return null;
}

export function hitTestVectorObject(pt: Point2D, obj: WorksheetVectorObject): boolean {
  const local = worldToLocal(pt, obj);
  const pad = Math.max(12, obj.strokeWidth * 0.9);
  const hw = obj.width / 2;
  const hh = obj.height / 2;

  if (Math.abs(local.x) > hw + pad || Math.abs(local.y) > hh + pad) {
    return false;
  }

  if (obj.kind === 'group' && obj.children) {
    return true;
  }

  if (obj.kind === 'line' || obj.kind === 'arrow') {
    return Math.abs(local.x) <= hw + pad && Math.abs(local.y) <= Math.max(14, obj.strokeWidth + 8);
  }

  if (obj.kind === 'text' || obj.kind === 'stamp' || obj.kind === 'triangle' || obj.kind === 'rectangle') {
    return true;
  }

  if (obj.kind === 'circle') {
    const rx = Math.max(4, hw + pad);
    const ry = Math.max(4, hh + pad);
    const norm = (local.x * local.x) / (rx * rx) + (local.y * local.y) / (ry * ry);
    return norm <= 1.08;
  }

  if (obj.kind === 'half-circle') {
    const rx = Math.max(4, hw + pad);
    const ry = Math.max(4, obj.height + pad);
    const dy = local.y - hh;
    const norm = (local.x * local.x) / (rx * rx) + (dy * dy) / (ry * ry);
    return dy <= pad && norm <= 1.1;
  }

  return true;
}

export function findTopmostVectorAt(
  pt: Point2D,
  objects: WorksheetVectorObject[]
): WorksheetVectorObject | null {
  for (let i = objects.length - 1; i >= 0; i--) {
    if (hitTestVectorObject(pt, objects[i])) {
      return objects[i];
    }
  }
  return null;
}

export function findVectorsInRect(
  start: Point2D,
  end: Point2D,
  objects: WorksheetVectorObject[]
): WorksheetVectorObject[] {
  const minX = Math.min(start.x, end.x);
  const maxX = Math.max(start.x, end.x);
  const minY = Math.min(start.y, end.y);
  const maxY = Math.max(start.y, end.y);

  return objects.filter((obj) => {
    const b = getObjectWorldBounds(obj);
    return b.maxX >= minX && b.minX <= maxX && b.maxY >= minY && b.minY <= maxY;
  });
}

function scaleChildRecursively(
  child: WorksheetVectorObject,
  sx: number,
  sy: number
): WorksheetVectorObject {
  const avgScale = (sx + sy) / 2;
  const scaled: WorksheetVectorObject = {
    ...child,
    cx: child.cx * sx,
    cy: child.cy * sy,
    width: Math.max(8, child.width * sx),
    height:
      child.kind === 'line' || child.kind === 'arrow'
        ? child.height
        : Math.max(8, child.height * sy),
    fontSize: child.fontSize
      ? Math.max(12, Math.min(120, Math.round(child.fontSize * avgScale)))
      : undefined,
    polygonPoints: child.polygonPoints
      ? child.polygonPoints.map((p) => ({ x: p.x, y: p.y }))
      : undefined,
    curvePoints: child.curvePoints
      ? [
          { x: child.curvePoints[0].x, y: child.curvePoints[0].y },
          { x: child.curvePoints[1].x, y: child.curvePoints[1].y },
          { x: child.curvePoints[2].x, y: child.curvePoints[2].y },
        ]
      : undefined,
    children: child.children
      ? child.children.map((c) => scaleChildRecursively(c, sx, sy))
      : undefined,
    eraseStrokes: child.eraseStrokes
      ? child.eraseStrokes.map((s) => ({
          radiusNorm: s.radiusNorm,
          points: s.points.map((p) => ({ x: p.x, y: p.y })),
        }))
      : undefined,
  };
  return scaled;
}

export function resizeVectorObject(
  orig: WorksheetVectorObject,
  handle: Exclude<TransformHandleId, 'rotate'>,
  currentWorldPt: Point2D,
  shiftKey: boolean
): WorksheetVectorObject {
  const localPt = worldToLocal(currentWorldPt, orig);

  const anchorX = handle === 'ne' || handle === 'se' ? -orig.width / 2 : orig.width / 2;
  const anchorY = handle === 'sw' || handle === 'se' ? -orig.height / 2 : orig.height / 2;

  const signX = handle === 'ne' || handle === 'se' ? 1 : -1;
  const signY = handle === 'sw' || handle === 'se' ? 1 : -1;

  let nextW = Math.max(16, (localPt.x - anchorX) * signX);
  let nextH = Math.max(16, (localPt.y - anchorY) * signY);

  if (orig.kind === 'line' || orig.kind === 'arrow') {
    nextH = orig.height;
    const newLocalCenter = {
      x: anchorX + (signX * nextW) / 2,
      y: 0,
    };
    const worldCenter = localToWorld(newLocalCenter, orig);
    return {
      ...orig,
      cx: worldCenter.x,
      cy: worldCenter.y,
      width: nextW,
      height: nextH,
    };
  }

  if (orig.kind === 'text' && orig.text) {
    const origDiag = Math.max(16, Math.hypot(orig.width, orig.height));
    const nextDiag = Math.hypot(nextW, nextH);
    const ratio = Math.max(0.35, Math.min(4.5, nextDiag / origDiag));
    const nextFontSize = Math.max(14, Math.min(120, Math.round((orig.fontSize || 32) * ratio)));
    const measured = measureTextDimensions(orig.text, nextFontSize);
    const newLocalCenter = {
      x: anchorX + (signX * measured.width) / 2,
      y: anchorY + (signY * measured.height) / 2,
    };
    const worldCenter = localToWorld(newLocalCenter, orig);
    return {
      ...orig,
      cx: worldCenter.x,
      cy: worldCenter.y,
      width: measured.width,
      height: measured.height,
      fontSize: nextFontSize,
    };
  }

  if (orig.kind === 'stamp' || orig.kind === 'group' || shiftKey) {
    const aspect = orig.width / Math.max(1, orig.height);
    if (nextW / nextH > aspect) {
      nextH = Math.max(16, nextW / aspect);
    } else {
      nextW = Math.max(16, nextH * aspect);
    }
  }

  const newLocalCenter = {
    x: anchorX + (signX * nextW) / 2,
    y: anchorY + (signY * nextH) / 2,
  };
  const worldCenter = localToWorld(newLocalCenter, orig);

  if (orig.kind === 'group' && orig.children) {
    const sx = nextW / Math.max(1, orig.width);
    const sy = nextH / Math.max(1, orig.height);
    return {
      ...orig,
      cx: worldCenter.x,
      cy: worldCenter.y,
      width: nextW,
      height: nextH,
      children: orig.children.map((c) => scaleChildRecursively(c, sx, sy)),
    };
  }

  return {
    ...orig,
    cx: worldCenter.x,
    cy: worldCenter.y,
    width: nextW,
    height: nextH,
  };
}

export function rotateVectorObject(
  orig: WorksheetVectorObject,
  currentWorldPt: Point2D,
  shiftKey: boolean
): WorksheetVectorObject {
  let angle = Math.atan2(currentWorldPt.y - orig.cy, currentWorldPt.x - orig.cx) + Math.PI / 2;
  if (shiftKey) {
    const step = Math.PI / 12;
    angle = Math.round(angle / step) * step;
  }
  return {
    ...orig,
    rotation: angle,
  };
}

export function drawSelectionOverlay(
  ctx: CanvasRenderingContext2D,
  obj: WorksheetVectorObject
) {
  const hx = obj.width / 2 + SELECTION_PAD;
  const hy = obj.height / 2 + SELECTION_PAD;

  ctx.save();
  ctx.translate(obj.cx, obj.cy);
  ctx.rotate(obj.rotation);

  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(-hx, -hy, hx * 2, hy * 2);

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(0, -hy);
  ctx.lineTo(0, -hy - ROTATE_HANDLE_OFFSET);
  ctx.stroke();

  const corners: Point2D[] = [
    { x: -hx, y: -hy },
    { x: hx, y: -hy },
    { x: hx, y: hy },
    { x: -hx, y: hy },
  ];
  for (const c of corners) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#0D9488';
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, -hy - ROTATE_HANDLE_OFFSET, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = '#0D9488';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -hy - ROTATE_HANDLE_OFFSET, 4.2, -Math.PI * 0.75, Math.PI * 0.65);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.restore();
}

export function drawMultiSelectionOverlay(
  ctx: CanvasRenderingContext2D,
  selectedObjects: WorksheetVectorObject[]
) {
  if (selectedObjects.length === 0) return;
  if (selectedObjects.length === 1) {
    drawSelectionOverlay(ctx, selectedObjects[0]);
    return;
  }

  // Highlight each individual item softly
  for (const obj of selectedObjects) {
    const hx = obj.width / 2 + 5;
    const hy = obj.height / 2 + 5;
    ctx.save();
    ctx.translate(obj.cx, obj.cy);
    ctx.rotate(obj.rotation);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(-hx, -hy, hx * 2, hy * 2);
    ctx.restore();
  }

  // Combined outer dashed frame
  const combined = getCombinedWorldBounds(selectedObjects);
  if (combined) {
    const pad = SELECTION_PAD + 2;
    ctx.save();
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 4]);
    ctx.strokeRect(
      combined.minX - pad,
      combined.minY - pad,
      combined.width + pad * 2,
      combined.height + pad * 2
    );
    ctx.restore();
  }
}

export function drawMarqueeSelectionBox(
  ctx: CanvasRenderingContext2D,
  start: Point2D,
  end: Point2D
) {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const w = Math.abs(end.x - start.x);
  const h = Math.abs(end.y - start.y);
  if (w < 2 && h < 2) return;

  ctx.save();
  ctx.fillStyle = 'rgba(13, 148, 136, 0.12)';
  ctx.strokeStyle = '#0D9488';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 4]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export function drawSnapGuides(
  ctx: CanvasRenderingContext2D,
  guides: SnapGuideLines,
  canvasWidth: number,
  canvasHeight: number
) {
  if (guides.x === undefined && guides.y === undefined) return;
  ctx.save();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  if (guides.x !== undefined) {
    ctx.beginPath();
    ctx.moveTo(guides.x, 0);
    ctx.lineTo(guides.x, canvasHeight);
    ctx.stroke();
  }
  if (guides.y !== undefined) {
    ctx.beginPath();
    ctx.moveTo(0, guides.y);
    ctx.lineTo(canvasWidth, guides.y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTrimCursor(
  ctx: CanvasRenderingContext2D,
  pt: Point2D,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(230, 57, 70, 0.14)';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#E63946';
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.restore();
}
