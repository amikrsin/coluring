import { PDFDocument } from 'pdf-lib';
import { PaperSize } from '../types';

export type TracingFontStyle = 'print-dashed' | 'dotted' | 'cursive-dashed';
export type TracingLineType = 'primary-3-line' | 'baseline-only' | 'none';
export type TracingRowSize = 'preschool' | 'primary' | 'elementary';
export type TracingOrientation = 'portrait' | 'landscape';

export interface TracingWorksheetConfig {
  title: string;
  showNameDate: boolean;
  showInstruction: boolean;
  instructionText: string;
  linesText: string;
  repeatPerRow: number;
  fontStyle: TracingFontStyle;
  lineType: TracingLineType;
  rowSize: TracingRowSize;
  letterSpacing: number; // -2 to 12 (percentage / relative tracking units)
  paperSize: PaperSize;
  orientation: TracingOrientation;
}

export const DEFAULT_TRACING_CONFIG: TracingWorksheetConfig = {
  title: 'Letter Tracing Practice',
  showNameDate: true,
  showInstruction: true,
  instructionText: 'Trace the letters carefully along the dotted lines.',
  linesText: 'A\nA\na\na\nB\nb',
  repeatPerRow: 8,
  fontStyle: 'print-dashed',
  lineType: 'primary-3-line',
  rowSize: 'primary',
  letterSpacing: 3,
  paperSize: 'letter',
  orientation: 'portrait',
};

export interface PaperMetricsPt {
  widthPt: number;
  heightPt: number;
  widthPx300: number;
  heightPx300: number;
}

export function getPaperMetrics(
  paperSize: PaperSize,
  orientation: TracingOrientation
): PaperMetricsPt {
  // US Letter: 8.5 x 11 in (612 x 792 pt, 2550 x 3300 px @ 300 DPI)
  // A4: 210 x 297 mm (595.28 x 841.89 pt, 2480 x 3508 px @ 300 DPI)
  const base =
    paperSize === 'a4'
      ? { wPt: 595.28, hPt: 841.89, wPx: 2480, hPx: 3508 }
      : { wPt: 612, hPt: 792, wPx: 2550, hPx: 3300 };

  if (orientation === 'landscape') {
    return {
      widthPt: base.hPt,
      heightPt: base.wPt,
      widthPx300: base.hPx,
      heightPx300: base.wPx,
    };
  }
  return {
    widthPt: base.wPt,
    heightPt: base.hPt,
    widthPx300: base.wPx,
    heightPx300: base.hPx,
  };
}

/**
 * Single-stroke normalized vector glyph definitions for authentic kids' handwriting tracing.
 * Coordinate space:
 *   y = 0.0  -> Topline (cap height / ascender)
 *   y = 0.5  -> Dashed Midline (x-height)
 *   y = 1.0  -> Baseline
 *   y = 1.38 -> Descender bottom (g, j, p, q, y)
 *   x in [0, advanceWidth]
 */
type StrokeOp =
  | { op: 'M'; x: number; y: number }
  | { op: 'L'; x: number; y: number }
  | { op: 'Q'; cx: number; cy: number; x: number; y: number }
  | { op: 'C'; c1x: number; c1y: number; c2x: number; c2y: number; x: number; y: number }
  | { op: 'A'; cx: number; cy: number; rx: number; ry: number; start: number; end: number; ccw?: boolean };

interface VectorGlyph {
  w: number;
  strokes: StrokeOp[][];
  /** Optional smooth cursive exit tail (added in cursive mode for flow) */
  cursiveTail?: { x: number; y: number; cx: number; cy: number; ex: number; ey: number };
}

const PI = Math.PI;
const M = (x: number, y: number): StrokeOp => ({ op: 'M', x, y });
const L = (x: number, y: number): StrokeOp => ({ op: 'L', x, y });
const Q = (cx: number, cy: number, x: number, y: number): StrokeOp => ({ op: 'Q', cx, cy, x, y });
const C = (
  c1x: number,
  c1y: number,
  c2x: number,
  c2y: number,
  x: number,
  y: number
): StrokeOp => ({ op: 'C', c1x, c1y, c2x, c2y, x, y });
const A = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  start: number,
  end: number,
  ccw = false
): StrokeOp => ({ op: 'A', cx, cy, rx, ry, start, end, ccw });

const MANUSCRIPT_GLYPHS: Record<string, VectorGlyph> = {
  // UPPERCASE A-Z
  A: {
    w: 0.72,
    strokes: [
      [M(0.36, 0.02), L(0.05, 0.99)],
      [M(0.36, 0.02), L(0.67, 0.99)],
      [M(0.16, 0.66), L(0.56, 0.66)],
    ],
  },
  B: {
    w: 0.66,
    strokes: [
      [M(0.08, 0.02), L(0.08, 0.99)],
      [
        M(0.08, 0.02),
        L(0.36, 0.02),
        C(0.58, 0.02, 0.6, 0.48, 0.36, 0.49),
        L(0.08, 0.49),
      ],
      [
        M(0.08, 0.49),
        L(0.4, 0.49),
        C(0.64, 0.49, 0.65, 0.99, 0.38, 0.99),
        L(0.08, 0.99),
      ],
    ],
  },
  C: {
    w: 0.68,
    strokes: [
      [A(0.38, 0.505, 0.31, 0.485, -0.22 * PI, -1.78 * PI, true)],
    ],
  },
  D: {
    w: 0.68,
    strokes: [
      [M(0.08, 0.02), L(0.08, 0.99)],
      [
        M(0.08, 0.02),
        L(0.28, 0.02),
        C(0.68, 0.02, 0.68, 0.99, 0.28, 0.99),
        L(0.08, 0.99),
      ],
    ],
  },
  E: {
    w: 0.6,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [M(0.1, 0.02), L(0.54, 0.02)],
      [M(0.1, 0.5), L(0.48, 0.5)],
      [M(0.1, 0.99), L(0.55, 0.99)],
    ],
  },
  F: {
    w: 0.58,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [M(0.1, 0.02), L(0.53, 0.02)],
      [M(0.1, 0.5), L(0.46, 0.5)],
    ],
  },
  G: {
    w: 0.72,
    strokes: [
      [A(0.38, 0.505, 0.31, 0.485, -0.22 * PI, -1.96 * PI, true)],
      [M(0.42, 0.52), L(0.68, 0.52), L(0.68, 0.99)],
    ],
  },
  H: {
    w: 0.68,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [M(0.58, 0.02), L(0.58, 0.99)],
      [M(0.1, 0.5), L(0.58, 0.5)],
    ],
  },
  I: {
    w: 0.42,
    strokes: [
      [M(0.21, 0.02), L(0.21, 0.99)],
      [M(0.07, 0.02), L(0.35, 0.02)],
      [M(0.07, 0.99), L(0.35, 0.99)],
    ],
  },
  J: {
    w: 0.56,
    strokes: [
      [
        M(0.42, 0.02),
        L(0.42, 0.74),
        C(0.42, 1.03, 0.06, 1.03, 0.06, 0.76),
      ],
      [M(0.22, 0.02), L(0.52, 0.02)],
    ],
  },
  K: {
    w: 0.66,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [M(0.58, 0.02), L(0.1, 0.54)],
      [M(0.24, 0.41), L(0.6, 0.99)],
    ],
  },
  L: {
    w: 0.56,
    strokes: [[M(0.1, 0.02), L(0.1, 0.99), L(0.52, 0.99)]],
  },
  M: {
    w: 0.84,
    strokes: [
      [M(0.08, 0.99), L(0.08, 0.02), L(0.42, 0.68), L(0.76, 0.02), L(0.76, 0.99)],
    ],
  },
  N: {
    w: 0.7,
    strokes: [[M(0.1, 0.99), L(0.1, 0.02), L(0.6, 0.99), L(0.6, 0.02)]],
  },
  O: {
    w: 0.74,
    strokes: [[A(0.37, 0.505, 0.31, 0.485, -0.5 * PI, 1.5 * PI, false)]],
  },
  P: {
    w: 0.64,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [
        M(0.1, 0.02),
        L(0.36, 0.02),
        C(0.62, 0.02, 0.62, 0.52, 0.36, 0.52),
        L(0.1, 0.52),
      ],
    ],
  },
  Q: {
    w: 0.76,
    strokes: [
      [A(0.37, 0.505, 0.31, 0.485, -0.5 * PI, 1.5 * PI, false)],
      [M(0.44, 0.74), L(0.7, 1.02)],
    ],
  },
  R: {
    w: 0.66,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [
        M(0.1, 0.02),
        L(0.36, 0.02),
        C(0.6, 0.02, 0.6, 0.51, 0.36, 0.51),
        L(0.1, 0.51),
      ],
      [M(0.34, 0.51), L(0.6, 0.99)],
    ],
  },
  S: {
    w: 0.62,
    strokes: [
      [
        M(0.55, 0.2),
        C(0.52, -0.02, 0.08, -0.02, 0.08, 0.24),
        C(0.08, 0.48, 0.56, 0.47, 0.56, 0.76),
        C(0.56, 1.03, 0.08, 1.03, 0.06, 0.8),
      ],
    ],
  },
  T: {
    w: 0.64,
    strokes: [
      [M(0.05, 0.02), L(0.59, 0.02)],
      [M(0.32, 0.02), L(0.32, 0.99)],
    ],
  },
  U: {
    w: 0.7,
    strokes: [
      [
        M(0.1, 0.02),
        L(0.1, 0.68),
        C(0.1, 1.04, 0.6, 1.04, 0.6, 0.68),
        L(0.6, 0.02),
      ],
    ],
  },
  V: {
    w: 0.7,
    strokes: [[M(0.06, 0.02), L(0.35, 0.99), L(0.64, 0.02)]],
  },
  W: {
    w: 0.92,
    strokes: [
      [M(0.05, 0.02), L(0.24, 0.99), L(0.46, 0.34), L(0.68, 0.99), L(0.87, 0.02)],
    ],
  },
  X: {
    w: 0.66,
    strokes: [
      [M(0.08, 0.02), L(0.58, 0.99)],
      [M(0.58, 0.02), L(0.08, 0.99)],
    ],
  },
  Y: {
    w: 0.66,
    strokes: [
      [M(0.07, 0.02), L(0.33, 0.52), L(0.59, 0.02)],
      [M(0.33, 0.52), L(0.33, 0.99)],
    ],
  },
  Z: {
    w: 0.64,
    strokes: [[M(0.08, 0.02), L(0.56, 0.02), L(0.08, 0.99), L(0.57, 0.99)]],
  },

  // LOWERCASE a-z (True Zaner-Bloser single-story manuscript)
  a: {
    w: 0.58,
    strokes: [
      [A(0.27, 0.75, 0.21, 0.24, -0.15 * PI, -2.15 * PI, true)],
      [M(0.48, 0.51), L(0.48, 0.99)],
    ],
    cursiveTail: { x: 0.48, y: 0.88, cx: 0.49, cy: 1.0, ex: 0.59, ey: 0.92 },
  },
  b: {
    w: 0.58,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [A(0.31, 0.75, 0.21, 0.24, -0.88 * PI, 0.88 * PI, false)],
    ],
  },
  c: {
    w: 0.52,
    strokes: [[A(0.29, 0.75, 0.22, 0.24, -0.22 * PI, -1.78 * PI, true)]],
    cursiveTail: { x: 0.46, y: 0.92, cx: 0.5, cy: 0.97, ex: 0.55, ey: 0.9 },
  },
  d: {
    w: 0.58,
    strokes: [
      [A(0.27, 0.75, 0.21, 0.24, -0.15 * PI, -2.15 * PI, true)],
      [M(0.48, 0.02), L(0.48, 0.99)],
    ],
    cursiveTail: { x: 0.48, y: 0.88, cx: 0.49, cy: 1.0, ex: 0.59, ey: 0.92 },
  },
  e: {
    w: 0.54,
    strokes: [
      [
        M(0.08, 0.74),
        L(0.48, 0.74),
        C(0.49, 0.44, 0.07, 0.44, 0.07, 0.75),
        C(0.07, 1.02, 0.39, 1.03, 0.47, 0.9),
      ],
    ],
    cursiveTail: { x: 0.47, y: 0.9, cx: 0.51, cy: 0.94, ex: 0.56, ey: 0.88 },
  },
  f: {
    w: 0.42,
    strokes: [
      [M(0.36, 0.14), C(0.34, -0.02, 0.17, -0.02, 0.17, 0.2), L(0.17, 0.99)],
      [M(0.05, 0.51), L(0.34, 0.51)],
    ],
  },
  g: {
    w: 0.58,
    strokes: [
      [A(0.27, 0.75, 0.21, 0.24, -0.15 * PI, -2.15 * PI, true)],
      [
        M(0.48, 0.51),
        L(0.48, 1.15),
        C(0.48, 1.42, 0.1, 1.42, 0.09, 1.24),
      ],
    ],
  },
  h: {
    w: 0.58,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [M(0.1, 0.72), C(0.1, 0.46, 0.48, 0.46, 0.48, 0.71), L(0.48, 0.99)],
    ],
    cursiveTail: { x: 0.48, y: 0.89, cx: 0.49, cy: 1.0, ex: 0.59, ey: 0.92 },
  },
  i: {
    w: 0.28,
    strokes: [
      [M(0.14, 0.51), L(0.14, 0.99)],
      [M(0.14, 0.31), L(0.14, 0.33)],
    ],
    cursiveTail: { x: 0.14, y: 0.89, cx: 0.15, cy: 1.0, ex: 0.26, ey: 0.92 },
  },
  j: {
    w: 0.34,
    strokes: [
      [M(0.22, 0.51), L(0.22, 1.16), C(0.22, 1.4, 0.04, 1.4, 0.02, 1.28)],
      [M(0.22, 0.31), L(0.22, 0.33)],
    ],
  },
  k: {
    w: 0.54,
    strokes: [
      [M(0.1, 0.02), L(0.1, 0.99)],
      [M(0.45, 0.51), L(0.12, 0.77)],
      [M(0.22, 0.7), L(0.47, 0.99)],
    ],
    cursiveTail: { x: 0.47, y: 0.95, cx: 0.51, cy: 1.0, ex: 0.57, ey: 0.92 },
  },
  l: {
    w: 0.28,
    strokes: [[M(0.14, 0.02), L(0.14, 0.99)]],
    cursiveTail: { x: 0.14, y: 0.89, cx: 0.15, cy: 1.0, ex: 0.26, ey: 0.92 },
  },
  m: {
    w: 0.84,
    strokes: [
      [M(0.09, 0.51), L(0.09, 0.99)],
      [M(0.09, 0.69), C(0.09, 0.46, 0.42, 0.46, 0.42, 0.69), L(0.42, 0.99)],
      [M(0.42, 0.69), C(0.42, 0.46, 0.75, 0.46, 0.75, 0.69), L(0.75, 0.99)],
    ],
    cursiveTail: { x: 0.75, y: 0.89, cx: 0.76, cy: 1.0, ex: 0.86, ey: 0.92 },
  },
  n: {
    w: 0.58,
    strokes: [
      [M(0.1, 0.51), L(0.1, 0.99)],
      [M(0.1, 0.7), C(0.1, 0.46, 0.48, 0.46, 0.48, 0.7), L(0.48, 0.99)],
    ],
    cursiveTail: { x: 0.48, y: 0.89, cx: 0.49, cy: 1.0, ex: 0.59, ey: 0.92 },
  },
  o: {
    w: 0.56,
    strokes: [[A(0.28, 0.75, 0.22, 0.24, -0.5 * PI, 1.5 * PI, false)]],
  },
  p: {
    w: 0.58,
    strokes: [
      [M(0.1, 0.51), L(0.1, 1.38)],
      [A(0.31, 0.75, 0.21, 0.24, -0.88 * PI, 0.88 * PI, false)],
    ],
  },
  q: {
    w: 0.58,
    strokes: [
      [A(0.27, 0.75, 0.21, 0.24, -0.15 * PI, -2.15 * PI, true)],
      [M(0.48, 0.51), L(0.48, 1.38)],
    ],
  },
  r: {
    w: 0.42,
    strokes: [
      [M(0.1, 0.51), L(0.1, 0.99)],
      [M(0.1, 0.68), C(0.12, 0.5, 0.28, 0.49, 0.37, 0.54)],
    ],
  },
  s: {
    w: 0.48,
    strokes: [
      [
        M(0.41, 0.6),
        C(0.38, 0.48, 0.08, 0.48, 0.08, 0.62),
        C(0.08, 0.75, 0.42, 0.74, 0.42, 0.88),
        C(0.42, 1.02, 0.08, 1.02, 0.07, 0.9),
      ],
    ],
  },
  t: {
    w: 0.4,
    strokes: [
      [M(0.19, 0.16), L(0.19, 0.88), C(0.19, 1.01, 0.31, 1.01, 0.36, 0.96)],
      [M(0.06, 0.51), L(0.34, 0.51)],
    ],
  },
  u: {
    w: 0.58,
    strokes: [
      [M(0.1, 0.51), L(0.1, 0.81), C(0.1, 1.02, 0.48, 1.02, 0.48, 0.8), L(0.48, 0.51)],
      [M(0.48, 0.51), L(0.48, 0.99)],
    ],
    cursiveTail: { x: 0.48, y: 0.89, cx: 0.49, cy: 1.0, ex: 0.59, ey: 0.92 },
  },
  v: {
    w: 0.54,
    strokes: [[M(0.07, 0.51), L(0.27, 0.99), L(0.47, 0.51)]],
  },
  w: {
    w: 0.78,
    strokes: [
      [M(0.06, 0.51), L(0.22, 0.99), L(0.39, 0.58), L(0.56, 0.99), L(0.72, 0.51)],
    ],
  },
  x: {
    w: 0.52,
    strokes: [
      [M(0.08, 0.51), L(0.44, 0.99)],
      [M(0.44, 0.51), L(0.08, 0.99)],
    ],
  },
  y: {
    w: 0.56,
    strokes: [
      [M(0.08, 0.51), L(0.28, 0.98)],
      [M(0.48, 0.51), L(0.22, 1.38)],
    ],
  },
  z: {
    w: 0.5,
    strokes: [[M(0.08, 0.51), L(0.43, 0.51), L(0.08, 0.99), L(0.44, 0.99)]],
  },

  // DIGITS 0-9
  '0': {
    w: 0.62,
    strokes: [[A(0.31, 0.505, 0.24, 0.485, -0.5 * PI, 1.5 * PI, false)]],
  },
  '1': {
    w: 0.44,
    strokes: [
      [M(0.11, 0.2), L(0.26, 0.02), L(0.26, 0.99)],
      [M(0.1, 0.99), L(0.4, 0.99)],
    ],
  },
  '2': {
    w: 0.6,
    strokes: [
      [
        M(0.09, 0.24),
        C(0.09, -0.02, 0.52, -0.02, 0.52, 0.26),
        C(0.52, 0.48, 0.24, 0.68, 0.08, 0.99),
        L(0.54, 0.99),
      ],
    ],
  },
  '3': {
    w: 0.58,
    strokes: [
      [
        M(0.1, 0.19),
        C(0.12, -0.02, 0.5, -0.02, 0.5, 0.25),
        C(0.5, 0.46, 0.34, 0.49, 0.22, 0.49),
        C(0.38, 0.49, 0.53, 0.55, 0.53, 0.76),
        C(0.53, 1.03, 0.1, 1.03, 0.08, 0.81),
      ],
    ],
  },
  '4': {
    w: 0.62,
    strokes: [
      [M(0.43, 0.99), L(0.43, 0.02), L(0.06, 0.69), L(0.56, 0.69)],
    ],
  },
  '5': {
    w: 0.6,
    strokes: [
      [
        M(0.5, 0.02),
        L(0.14, 0.02),
        L(0.11, 0.46),
        C(0.26, 0.36, 0.54, 0.43, 0.54, 0.72),
        C(0.54, 1.03, 0.12, 1.03, 0.08, 0.82),
      ],
    ],
  },
  '6': {
    w: 0.6,
    strokes: [
      [
        M(0.48, 0.14),
        C(0.36, -0.03, 0.08, 0.06, 0.08, 0.56),
        C(0.08, 1.02, 0.53, 1.02, 0.53, 0.72),
        C(0.53, 0.44, 0.11, 0.44, 0.09, 0.71),
      ],
    ],
  },
  '7': {
    w: 0.58,
    strokes: [[M(0.07, 0.02), L(0.53, 0.02), L(0.22, 0.99)]],
  },
  '8': {
    w: 0.6,
    strokes: [
      [
        M(0.3, 0.48),
        C(0.06, 0.46, 0.07, 0.02, 0.3, 0.02),
        C(0.53, 0.02, 0.54, 0.46, 0.3, 0.48),
        C(0.04, 0.5, 0.04, 0.99, 0.3, 0.99),
        C(0.56, 0.99, 0.56, 0.5, 0.3, 0.48),
      ],
    ],
  },
  '9': {
    w: 0.6,
    strokes: [
      [
        M(0.51, 0.3),
        C(0.51, 0.58, 0.08, 0.58, 0.08, 0.29),
        C(0.08, -0.01, 0.52, -0.01, 0.52, 0.42),
        C(0.52, 0.95, 0.25, 1.04, 0.12, 0.88),
      ],
    ],
  },

  // Common punctuation
  '-': {
    w: 0.42,
    strokes: [[M(0.08, 0.62), L(0.34, 0.62)]],
  },
  '.': {
    w: 0.24,
    strokes: [[M(0.12, 0.94), L(0.12, 0.97)]],
  },
  ',': {
    w: 0.26,
    strokes: [[M(0.14, 0.92), Q(0.14, 1.06, 0.08, 1.12)]],
  },
  '!': {
    w: 0.26,
    strokes: [
      [M(0.13, 0.04), L(0.13, 0.74)],
      [M(0.13, 0.94), L(0.13, 0.97)],
    ],
  },
  '?': {
    w: 0.52,
    strokes: [
      [
        M(0.09, 0.22),
        C(0.1, 0.0, 0.44, 0.0, 0.44, 0.24),
        C(0.44, 0.44, 0.25, 0.48, 0.25, 0.7),
      ],
      [M(0.25, 0.94), L(0.25, 0.97)],
    ],
  },
  "'": {
    w: 0.22,
    strokes: [[M(0.11, 0.06), L(0.11, 0.26)]],
  },
  ' ': {
    w: 0.34,
    strokes: [],
  },
};

function drawStrokeOpPath(
  ctx: CanvasRenderingContext2D,
  ops: StrokeOp[],
  ox: number,
  oy: number,
  unitH: number
) {
  ctx.beginPath();
  for (const s of ops) {
    if (s.op === 'M') {
      ctx.moveTo(ox + s.x * unitH, oy + s.y * unitH);
    } else if (s.op === 'L') {
      ctx.lineTo(ox + s.x * unitH, oy + s.y * unitH);
    } else if (s.op === 'Q') {
      ctx.quadraticCurveTo(
        ox + s.cx * unitH,
        oy + s.cy * unitH,
        ox + s.x * unitH,
        oy + s.y * unitH
      );
    } else if (s.op === 'C') {
      ctx.bezierCurveTo(
        ox + s.c1x * unitH,
        oy + s.c1y * unitH,
        ox + s.c2x * unitH,
        oy + s.c2y * unitH,
        ox + s.x * unitH,
        oy + s.y * unitH
      );
    } else if (s.op === 'A') {
      ctx.ellipse(
        ox + s.cx * unitH,
        oy + s.cy * unitH,
        s.rx * unitH,
        s.ry * unitH,
        0,
        s.start,
        s.end,
        Boolean(s.ccw)
      );
    }
  }
  ctx.stroke();
}

function measureTokenWidth(
  token: string,
  unitH: number,
  charGapUnit: number,
  ctx: CanvasRenderingContext2D,
  fontStyle: TracingFontStyle
): number {
  let total = 0;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    const glyph = MANUSCRIPT_GLYPHS[ch];
    if (glyph) {
      total += glyph.w * unitH;
    } else {
      ctx.save();
      ctx.font =
        fontStyle === 'cursive-dashed'
          ? `500 ${Math.round(unitH * 1.12)}px "Dancing Script", cursive`
          : `400 ${Math.round(unitH * 1.08)}px "Andika", "Plus Jakarta Sans", sans-serif`;
      total += ctx.measureText(ch).width;
      ctx.restore();
    }
    if (i < token.length - 1) {
      total += charGapUnit * unitH;
    }
  }
  return total;
}

function drawTokenAt(
  ctx: CanvasRenderingContext2D,
  token: string,
  startX: number,
  topY: number,
  unitH: number,
  charGapUnit: number,
  fontStyle: TracingFontStyle
) {
  let cursorX = startX;
  const isCursive = fontStyle === 'cursive-dashed';
  const isDotted = fontStyle === 'dotted';
  const strokeW = Math.max(1.5, unitH * (isDotted ? 0.044 : isCursive ? 0.036 : 0.04));

  ctx.save();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isDotted) {
    ctx.setLineDash([Math.max(0.5, strokeW * 0.12), Math.max(4, unitH * 0.088)]);
  } else if (isCursive) {
    ctx.setLineDash([Math.max(3, unitH * 0.075), Math.max(2.5, unitH * 0.062)]);
  } else {
    ctx.setLineDash([Math.max(3.5, unitH * 0.088), Math.max(3, unitH * 0.068)]);
  }

  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    const glyph = MANUSCRIPT_GLYPHS[ch];

    if (glyph) {
      ctx.save();
      if (isCursive) {
        // Classic D'Nealian ~12-degree forward cursive slant anchored on the baseline
        const baseY = topY + unitH;
        const slant = -0.21;
        ctx.translate(cursorX, baseY);
        ctx.transform(1, 0, slant, 1, 0, 0);
        ctx.translate(-cursorX, -baseY);
      }

      for (const stroke of glyph.strokes) {
        drawStrokeOpPath(ctx, stroke, cursorX, topY, unitH);
      }

      if (isCursive && glyph.cursiveTail) {
        const tail = glyph.cursiveTail;
        drawStrokeOpPath(
          ctx,
          [M(tail.x, tail.y), Q(tail.cx, tail.cy, tail.ex, tail.ey)],
          cursorX,
          topY,
          unitH
        );
      }
      ctx.restore();
      cursorX += glyph.w * unitH;
    } else {
      // Graceful fallback for accented/international characters using loaded web fonts
      ctx.save();
      ctx.font = isCursive
        ? `500 ${Math.round(unitH * 1.12)}px "Dancing Script", cursive`
        : `400 ${Math.round(unitH * 1.08)}px "Andika", "Plus Jakarta Sans", sans-serif`;
      ctx.lineWidth = Math.max(1.2, unitH * 0.024);
      ctx.strokeText(ch, cursorX, topY + unitH * 0.98);
      const measured = ctx.measureText(ch).width;
      ctx.restore();
      cursorX += measured;
    }

    if (i < token.length - 1) {
      cursorX += charGapUnit * unitH;
    }
  }

  ctx.restore();
}

export interface WorksheetLayoutPlan {
  parsedLines: string[];
  rowsPerPage: number;
  totalPages: number;
  pages: string[][];
}

function getRowHeightRatio(rowSize: TracingRowSize): number {
  // Fraction of usable page height per row (guide box + comfortable vertical breathing room)
  if (rowSize === 'preschool') return 0.145;
  if (rowSize === 'elementary') return 0.088;
  return 0.114; // primary (medium)
}

export const MAX_WORKSHEET_LINES = 100;
export const MAX_CHARS_PER_LINE = 48;
export const MAX_WORKSHEET_PAGES = 20;

export function computeWorksheetPlan(config: TracingWorksheetConfig): WorksheetLayoutPlan {
  const rawLines = config.linesText
    .split(/\r?\n/)
    .map((l) => l.trim().slice(0, MAX_CHARS_PER_LINE))
    .filter((l) => l.length > 0)
    .slice(0, MAX_WORKSHEET_LINES);
  const parsedLines = rawLines.length > 0 ? rawLines : ['A', 'a'];

  const metrics = getPaperMetrics(config.paperSize, config.orientation);
  const scale = metrics.heightPx300 / 3300; // normalize against US Letter Portrait 3300px height

  const marginTop = 165 * scale;
  const marginBottom = 165 * scale;
  const headerH =
    (config.title.trim() ? 140 : 20) * scale +
    (config.showNameDate ? 120 : 0) * scale +
    (config.showInstruction && config.instructionText.trim() ? 86 : 0) * scale +
    40 * scale;

  const usableH = Math.max(600 * scale, metrics.heightPx300 - marginTop - marginBottom - headerH);
  const targetBandH =
    config.rowSize === 'preschool'
      ? 245 * scale
      : config.rowSize === 'elementary'
      ? 142 * scale
      : 186 * scale;
  const targetRowPitch = targetBandH * 1.62;
  const rowsPerPage = Math.max(2, Math.min(14, Math.floor(usableH / targetRowPitch)));

  const pages: string[][] = [];
  for (let i = 0; i < parsedLines.length && pages.length < MAX_WORKSHEET_PAGES; i += rowsPerPage) {
    pages.push(parsedLines.slice(i, i + rowsPerPage));
  }
  if (pages.length === 0) pages.push(['A']);

  return {
    parsedLines,
    rowsPerPage,
    totalPages: pages.length,
    pages,
  };
}

/**
 * Renders a single page (0-indexed) of the tracing worksheet onto any canvas at any resolution.
 * Used identically for the live preview canvas AND full 300 DPI PDF/Print export.
 */
export function renderTracingPageToCanvas(
  canvas: HTMLCanvasElement,
  config: TracingWorksheetConfig,
  pageIndex: number,
  targetLongSidePx: number
): WorksheetLayoutPlan {
  const plan = computeWorksheetPlan(config);
  const safePageIdx = Math.max(0, Math.min(plan.totalPages - 1, pageIndex));
  const pageLines = plan.pages[safePageIdx] || ['A'];

  const metrics = getPaperMetrics(config.paperSize, config.orientation);
  const aspect = metrics.widthPx300 / metrics.heightPx300;
  const w =
    aspect >= 1
      ? Math.round(targetLongSidePx)
      : Math.round(targetLongSidePx * aspect);
  const h =
    aspect >= 1
      ? Math.round(targetLongSidePx / aspect)
      : Math.round(targetLongSidePx);

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return plan;

  // Scale factor relative to 300 DPI reference dimensions
  const s = h / metrics.heightPx300;
  const unitScale = (metrics.heightPx300 / 3300) * s;

  // Crisp pure-white printable paper background
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const marginX = Math.round(180 * unitScale);
  const marginTop = Math.round(165 * unitScale);
  const marginBottom = Math.round(150 * unitScale);
  const contentW = w - marginX * 2;
  let cursorY = marginTop;

  // 1. Optional Name & Date Line (top utility bar, classroom-ready)
  if (config.showNameDate) {
    const labelSize = Math.round(44 * unitScale);
    ctx.font = `700 ${labelSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#1E293B';
    ctx.textBaseline = 'alphabetic';

    const nameLabel = 'Name:';
    const dateLabel = 'Date:';
    const nameLabelW = ctx.measureText(nameLabel).width;
    const dateLabelW = ctx.measureText(dateLabel).width;

    const lineY = cursorY + Math.round(48 * unitScale);
    const dateBlockW = Math.round(contentW * 0.3);
    const gapBetween = Math.round(70 * unitScale);
    const nameLineStart = marginX + nameLabelW + Math.round(22 * unitScale);
    const nameLineEnd = marginX + contentW - dateBlockW - gapBetween;
    const dateStart = marginX + contentW - dateBlockW;
    const dateLineStart = dateStart + dateLabelW + Math.round(22 * unitScale);
    const dateLineEnd = marginX + contentW;

    ctx.fillText(nameLabel, marginX, lineY);
    ctx.fillText(dateLabel, dateStart, lineY);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = Math.max(1, 3 * unitScale);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(nameLineStart, lineY + Math.round(6 * unitScale));
    ctx.lineTo(nameLineEnd, lineY + Math.round(6 * unitScale));
    ctx.moveTo(dateLineStart, lineY + Math.round(6 * unitScale));
    ctx.lineTo(dateLineEnd, lineY + Math.round(6 * unitScale));
    ctx.stroke();

    cursorY += Math.round(112 * unitScale);
  }

  // 2. Worksheet Title
  const cleanTitle = config.title.trim();
  if (cleanTitle) {
    const titleSize = Math.round(76 * unitScale);
    ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#0F1E36';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(cleanTitle, w / 2, cursorY + Math.round(74 * unitScale), contentW);
    ctx.textAlign = 'left';
    cursorY += Math.round(112 * unitScale);
  }

  // 3. Optional Instruction Line
  const cleanInstruction = config.instructionText.trim();
  if (config.showInstruction && cleanInstruction) {
    const instrSize = Math.round(40 * unitScale);
    ctx.font = `500 ${instrSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(cleanInstruction, w / 2, cursorY + Math.round(38 * unitScale), contentW);
    ctx.textAlign = 'left';
    cursorY += Math.round(78 * unitScale);
  }

  cursorY += Math.round(28 * unitScale);

  // 4. Tracing Guide Rows
  const usableH = Math.max(200 * unitScale, h - marginBottom - cursorY);
  const ratio = getRowHeightRatio(config.rowSize);
  const desiredBandH =
    config.rowSize === 'preschool'
      ? 245 * unitScale
      : config.rowSize === 'elementary'
      ? 142 * unitScale
      : 186 * unitScale;

  // Keep rows generously spaced without stretching awkwardly if only 2-3 lines exist
  const maxPitch = usableH / Math.max(pageLines.length, 1);
  const idealPitch = Math.max(desiredBandH * 1.62, usableH * ratio);
  const rowPitch = Math.min(maxPitch, idealPitch * 1.18);
  const bandH = Math.min(desiredBandH, rowPitch * 0.64);

  const repeatCount = Math.max(1, Math.min(12, Math.round(config.repeatPerRow)));
  const charGapUnit = Math.max(0.04, 0.08 + config.letterSpacing * 0.015);
  const repeatGapPx = Math.max(
    bandH * 0.16,
    bandH * (0.28 + config.letterSpacing * 0.045)
  );

  for (let rowIdx = 0; rowIdx < pageLines.length; rowIdx++) {
    const lineText = pageLines[rowIdx];
    const topY = cursorY + rowIdx * rowPitch;
    const midY = topY + bandH * 0.5;
    const baseY = topY + bandH;

    // Guide lines
    if (config.lineType !== 'none') {
      ctx.save();
      const guideW = Math.max(1, 2.8 * unitScale);
      ctx.lineWidth = guideW;

      if (config.lineType === 'primary-3-line') {
        // Solid sky/slate top line
        ctx.strokeStyle = '#93C5FD';
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(marginX, topY);
        ctx.lineTo(marginX + contentW, topY);
        ctx.stroke();

        // Dashed rose/coral midline (classic primary handwriting paper)
        ctx.strokeStyle = '#FCA5A5';
        ctx.setLineDash([Math.max(4, 14 * unitScale), Math.max(4, 12 * unitScale)]);
        ctx.beginPath();
        ctx.moveTo(marginX, midY);
        ctx.lineTo(marginX + contentW, midY);
        ctx.stroke();

        // Solid crisp baseline
        ctx.strokeStyle = '#60A5FA';
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(marginX, baseY);
        ctx.lineTo(marginX + contentW, baseY);
        ctx.stroke();
      } else if (config.lineType === 'baseline-only') {
        ctx.strokeStyle = '#94A3B8';
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(marginX, baseY);
        ctx.lineTo(marginX + contentW, baseY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Measure one repeat of the line token at current bandH
    const singleW = measureTokenWidth(
      lineText,
      bandH,
      charGapUnit,
      ctx,
      config.fontStyle
    );
    const padLeft = Math.round(24 * unitScale);
    const availW = Math.max(100 * unitScale, contentW - padLeft * 2);

    // Compute how many repeats fit gracefully, or smoothly scale down if a single long word exceeds width
    let drawUnitH = bandH;
    let drawTopY = topY;
    let actualRepeats = repeatCount;
    let gap = repeatGapPx;

    if (singleW > availW) {
      const shrink = availW / singleW;
      drawUnitH = bandH * shrink;
      drawTopY = baseY - drawUnitH;
      actualRepeats = 1;
      gap = 0;
    } else {
      // Fit up to requested repeats without ever overflowing the right margin
      const maxFit = Math.max(
        1,
        Math.floor((availW + repeatGapPx) / Math.max(1, singleW + repeatGapPx))
      );
      actualRepeats = Math.min(repeatCount, maxFit);

      // Distribute cleanly across the row when multiple repeats are requested
      if (actualRepeats > 1) {
        const totalContentW = actualRepeats * singleW;
        const evenGap = (availW - totalContentW) / (actualRepeats - 1);
        // Clamp gap so 2 repeats aren't flung to opposite edges unnecessarily
        const maxComfortableGap = Math.max(repeatGapPx * 2.2, bandH * 1.4);
        gap = Math.min(evenGap, maxComfortableGap);
      }
    }

    let x = marginX + padLeft;
    for (let r = 0; r < actualRepeats; r++) {
      drawTokenAt(ctx, lineText, x, drawTopY, drawUnitH, charGapUnit, config.fontStyle);
      x += singleW + gap;
    }
  }

  // 5. Subtle Clorzilla Footer Watermark
  const footerSize = Math.round(30 * unitScale);
  ctx.font = `600 ${footerSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#94A3B8';
  ctx.textBaseline = 'alphabetic';
  const footerY = h - Math.round(62 * unitScale);

  ctx.textAlign = 'left';
  ctx.fillText('clorzilla.com  •  Free Printable Letter Tracing Worksheet', marginX, footerY);

  ctx.textAlign = 'right';
  const paperTag = config.paperSize === 'a4' ? 'A4' : 'US Letter';
  const pageTag =
    plan.totalPages > 1 ? `Page ${safePageIdx + 1} of ${plan.totalPages}  •  ` : '';
  ctx.fillText(`${pageTag}${paperTag} • 300 DPI`, w - marginX, footerY);

  ctx.restore();
  return plan;
}

function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode worksheet page image.'));
          return;
        }
        blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(reject);
      },
      'image/png'
    );
  });
}

/**
 * Generates a crisp, multi-page 300 DPI PDF matching the live preview 1:1.
 */
export async function generateTracingWorksheetPdfBytes(
  config: TracingWorksheetConfig
): Promise<Uint8Array> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const metrics = getPaperMetrics(config.paperSize, config.orientation);
  const plan = computeWorksheetPlan(config);
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(config.title.trim() || 'Letter Tracing Practice');
  pdfDoc.setAuthor('Clorzilla (clorzilla.com)');
  pdfDoc.setSubject('Free Printable 300 DPI Letter Tracing Worksheet');
  pdfDoc.setCreator('Clorzilla Letter Tracing Worksheet Generator');

  const offscreen = document.createElement('canvas');
  const longSide300 = Math.max(metrics.widthPx300, metrics.heightPx300);

  for (let i = 0; i < plan.totalPages; i++) {
    renderTracingPageToCanvas(offscreen, config, i, longSide300);
    const pngBytes = await canvasToPngBytes(offscreen);
    const pngImage = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([metrics.widthPt, metrics.heightPt]);
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: metrics.widthPt,
      height: metrics.heightPt,
    });
  }

  return pdfDoc.save();
}

/**
 * Generates a crisp 300 DPI PNG blob of the currently viewed worksheet page.
 */
export async function generateTracingPagePngBlob(
  config: TracingWorksheetConfig,
  pageIndex: number
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const metrics = getPaperMetrics(config.paperSize, config.orientation);
  const offscreen = document.createElement('canvas');
  const longSide300 = Math.max(metrics.widthPx300, metrics.heightPx300);
  renderTracingPageToCanvas(offscreen, config, pageIndex, longSide300);

  return new Promise((resolve, reject) => {
    offscreen.toBlob((blob) => {
      offscreen.width = 0;
      offscreen.height = 0;
      if (!blob) {
        reject(new Error('Failed to encode worksheet PNG image.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

/**
 * Prints all generated 300 DPI worksheet pages cleanly via a hidden print iframe
 * with exact @page paper format & orientation.
 */
export async function printTracingWorksheet(config: TracingWorksheetConfig): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore
    }
  }

  const metrics = getPaperMetrics(config.paperSize, config.orientation);
  const plan = computeWorksheetPlan(config);
  const offscreen = document.createElement('canvas');
  // 2400px long side gives crystal-clear browser print output while staying fast on mobile memory
  const printLongSide = Math.min(2400, Math.max(metrics.widthPx300, metrics.heightPx300));
  const dataUrls: string[] = [];

  for (let i = 0; i < plan.totalPages; i++) {
    renderTracingPageToCanvas(offscreen, config, i, printLongSide);
    dataUrls.push(offscreen.toDataURL('image/png'));
  }

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return;
  }

  doc.title = `${config.title.trim() || 'Letter Tracing Practice'} - clorzilla.com`;
  const style = doc.createElement('style');
  const pageSizeCss = `${config.paperSize === 'a4' ? 'A4' : 'letter'} ${config.orientation}`;
  style.textContent = `
    @page { size: ${pageSizeCss}; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .sheet-page { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; page-break-after: always; break-after: page; }
    .sheet-page:last-child { page-break-after: auto; break-after: auto; }
    img { max-width: 100%; max-height: 100%; width: 100%; height: 100%; object-fit: contain; display: block; }
  `;
  doc.head.appendChild(style);

  let loadedCount = 0;
  let printed = false;
  let cleaned = false;
  const cleanupIframe = () => {
    if (cleaned) return;
    cleaned = true;
    iframe.remove();
  };
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow?.addEventListener('afterprint', cleanupIframe, { once: true });
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(cleanupIframe, 60000);
    }
  };

  for (let i = 0; i < dataUrls.length; i++) {
    const wrap = doc.createElement('div');
    wrap.className = 'sheet-page';
    const img = doc.createElement('img');
    img.alt = `Worksheet page ${i + 1}`;
    img.addEventListener(
      'load',
      () => {
        loadedCount += 1;
        if (loadedCount >= dataUrls.length) triggerPrint();
      },
      { once: true }
    );
    img.addEventListener('error', () => {
      loadedCount += 1;
      if (loadedCount >= dataUrls.length) triggerPrint();
    });
    img.src = dataUrls[i];
    wrap.appendChild(img);
    doc.body.appendChild(wrap);
  }
}
