import { PDFDocument } from 'pdf-lib';
import { Locale, PaperSize } from '../types';
import { getMathLocalePack } from '../data/math-i18n';
import { drawWrappedTitle } from './canvas-text';
import { canvasToPngBlob, clampCanvasDimensions } from './download-file';

export type MathOperation = 'add' | 'sub' | 'mul' | 'div';
export type MathProblemCount = 12 | 16 | 20 | 24 | 30;
export type MathProblemLayout = 'vertical' | 'horizontal';

export interface MathWorksheetConfig {
  language: Locale;
  title: string;
  showNameDateScore: boolean;
  operations: MathOperation[];
  minNumber: number;
  maxNumber: number;
  noNegatives: boolean;
  wholeDivisionOnly: boolean;
  problemCount: MathProblemCount;
  layout: MathProblemLayout;
  paperSize: PaperSize;
  includeAnswerKey: boolean;
  seed: number;
}

export interface MathProblem {
  index: number;
  op: MathOperation;
  symbol: '+' | '−' | '×' | '÷';
  a: number;
  b: number;
  answerText: string;
}

export interface GradePreset {
  id: 'kindergarten' | 'grade-1' | 'grade-2' | 'grade-3';
  label: string;
  rangeLabel: string;
  min: number;
  max: number;
}

export const GRADE_PRESETS: GradePreset[] = [
  { id: 'kindergarten', label: 'Kindergarten', rangeLabel: '1–10', min: 1, max: 10 },
  { id: 'grade-1', label: 'Grade 1', rangeLabel: '1–20', min: 1, max: 20 },
  { id: 'grade-2', label: 'Grade 2', rangeLabel: '1–50', min: 1, max: 50 },
  { id: 'grade-3', label: 'Grade 3+', rangeLabel: '1–100', min: 1, max: 100 },
];

export const DEFAULT_MATH_CONFIG: MathWorksheetConfig = {
  language: 'en',
  title: 'Math Practice Worksheet',
  showNameDateScore: true,
  operations: ['add', 'sub'],
  minNumber: 1,
  maxNumber: 20,
  noNegatives: true,
  wholeDivisionOnly: true,
  problemCount: 20,
  layout: 'vertical',
  paperSize: 'letter',
  includeAnswerKey: true,
  seed: 51829,
};

const OP_SYMBOLS: Record<MathOperation, '+' | '−' | '×' | '÷'> = {
  add: '+',
  sub: '−',
  mul: '×',
  div: '÷',
};

function createRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rand: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return min + Math.floor(rand() * (max - min + 1));
}

function shuffleInPlace<T>(arr: T[], rand: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function normalizeRange(rawMin: number, rawMax: number): { min: number; max: number } {
  const safeMin = Number.isFinite(rawMin) ? Math.max(0, Math.min(999, Math.floor(rawMin))) : 1;
  const safeMax = Number.isFinite(rawMax) ? Math.max(1, Math.min(999, Math.floor(rawMax))) : 20;
  if (safeMin > safeMax) {
    return { min: safeMax, max: safeMin };
  }
  return { min: safeMin, max: safeMax };
}

function buildWholeDivisionPool(
  min: number,
  max: number
): { nonTrivial: [number, number][]; all: [number, number][] } {
  const nonTrivial: [number, number][] = [];
  const all: [number, number][] = [];
  const divisorMin = Math.max(1, min);

  // Sample cleanly for wide ranges while staying fast in the browser
  const span = max - min + 1;
  if (span <= 250) {
    for (let b = divisorMin; b <= max; b++) {
      const qMin = Math.max(min === 0 ? 0 : 1, Math.ceil(min / b));
      const qMax = Math.floor(max / b);
      for (let q = qMin; q <= qMax; q++) {
        const a = b * q;
        if (a < min || a > max) continue;
        all.push([a, b]);
        if (b > 1 && q > 1) {
          nonTrivial.push([a, b]);
        }
      }
    }
  } else {
    // Wide custom ranges (e.g. 1–999): build rich deterministic pool without O(N^2) overhead
    for (let b = Math.max(2, divisorMin); b <= Math.min(max, 120); b++) {
      const qMin = Math.max(2, Math.ceil(min / b));
      const qMax = Math.floor(max / b);
      for (let q = qMin; q <= qMax && nonTrivial.length < 3000; q++) {
        const a = b * q;
        if (a >= min && a <= max) {
          nonTrivial.push([a, b]);
          all.push([a, b]);
        }
      }
    }
    if (all.length === 0) {
      for (let b = divisorMin; b <= Math.min(max, divisorMin + 100); b++) {
        all.push([b, b]);
      }
    }
  }

  return { nonTrivial, all };
}

function generateCandidateForOp(
  op: MathOperation,
  min: number,
  max: number,
  noNegatives: boolean,
  wholeDivisionOnly: boolean,
  divPool: { nonTrivial: [number, number][]; all: [number, number][] } | null,
  rand: () => number
): { a: number; b: number; answerText: string } {
  if (op === 'add') {
    const a = randInt(rand, min, max);
    const b = randInt(rand, min, max);
    return { a, b, answerText: String(a + b) };
  }

  if (op === 'sub') {
    let a = randInt(rand, min, max);
    let b = randInt(rand, min, max);
    if (noNegatives && a < b) {
      const tmp = a;
      a = b;
      b = tmp;
    }
    return { a, b, answerText: String(a - b) };
  }

  if (op === 'mul') {
    const a = randInt(rand, min, max);
    const b = randInt(rand, min, max);
    return { a, b, answerText: String(a * b) };
  }

  // Division (never divide by zero)
  if (wholeDivisionOnly) {
    if (divPool && divPool.nonTrivial.length > 0 && rand() < 0.88) {
      const [a, b] = divPool.nonTrivial[Math.floor(rand() * divPool.nonTrivial.length)];
      return { a, b, answerText: String(a / b) };
    }
    if (divPool && divPool.all.length > 0) {
      const [a, b] = divPool.all[Math.floor(rand() * divPool.all.length)];
      return { a, b, answerText: String(a / b) };
    }
    // Fallback when [min, max] contains no divisible pair (e.g., min=5, max=9) -> clean factor pair within bounds
    const b = Math.max(1, randInt(rand, Math.max(1, min), Math.max(1, max)));
    const a = b;
    return { a, b, answerText: '1' };
  }

  // Remainder-friendly division when "Whole numbers only" is toggled OFF
  const safeDivMin = Math.max(1, min);
  const safeDivMax = Math.max(safeDivMin, max);
  let a = randInt(rand, min, max);
  let b = randInt(rand, safeDivMin, safeDivMax);
  if (a < b && max > safeDivMin) {
    const tmp = a;
    a = b;
    b = Math.max(1, tmp);
  }
  const quotient = Math.floor(a / b);
  const remainder = a % b;
  const answerText = remainder === 0 ? String(quotient) : `${quotient} R ${remainder}`;
  return { a, b, answerText };
}

function problemExactKey(op: MathOperation, a: number, b: number): string {
  return `${op}:${a}:${b}`;
}

function problemCanonicalKey(op: MathOperation, a: number, b: number): string {
  if (op === 'add' || op === 'mul') {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    return `${op}:${lo}:${hi}`;
  }
  return `${op}:${a}:${b}`;
}

/**
 * Generates a balanced, deduplicated list of math problems matching all selected
 * operations, number range, and kid-friendly constraints.
 */
export function generateMathProblems(config: MathWorksheetConfig): MathProblem[] {
  const ops: MathOperation[] =
    config.operations.length > 0 ? [...config.operations] : ['add'];
  const { min, max } = normalizeRange(config.minNumber, config.maxNumber);
  const count = config.problemCount;

  const opFingerprint = ops.reduce((acc, op) => acc * 31 + op.charCodeAt(0), 17);
  const rand = createRng(
    (config.seed ^
      (opFingerprint * 7919) ^
      (min * 104729) ^
      (max * 15485863) ^
      (count * 997) ^
      (config.noNegatives ? 131 : 0) ^
      (config.wholeDivisionOnly ? 263 : 0)) >>>
      0
  );

  // Build balanced operation slots across the sheet and shuffle their order
  const opSlots: MathOperation[] = [];
  for (let i = 0; i < count; i++) {
    opSlots.push(ops[i % ops.length]);
  }
  shuffleInPlace(opSlots, rand);

  const divPool =
    ops.includes('div') && config.wholeDivisionOnly
      ? buildWholeDivisionPool(min, max)
      : null;

  const usedCanonical = new Set<string>();
  const usedExact = new Set<string>();
  const problems: MathProblem[] = [];

  for (let i = 0; i < count; i++) {
    const op = opSlots[i];
    let chosen: { a: number; b: number; answerText: string } | null = null;

    // Pass 1: avoid both exact and commutative duplicates (e.g. 3+5 and 5+3)
    for (let attempt = 0; attempt < 45; attempt++) {
      const cand = generateCandidateForOp(
        op,
        min,
        max,
        config.noNegatives,
        config.wholeDivisionOnly,
        divPool,
        rand
      );
      const cKey = problemCanonicalKey(op, cand.a, cand.b);
      if (!usedCanonical.has(cKey)) {
        chosen = cand;
        break;
      }
    }

    // Pass 2: if commutative space is exhausted (small range), avoid exact duplicates
    if (!chosen) {
      for (let attempt = 0; attempt < 35; attempt++) {
        const cand = generateCandidateForOp(
          op,
          min,
          max,
          config.noNegatives,
          config.wholeDivisionOnly,
          divPool,
          rand
        );
        const eKey = problemExactKey(op, cand.a, cand.b);
        if (!usedExact.has(eKey)) {
          chosen = cand;
          break;
        }
      }
    }

    // Pass 3: deterministic fallback when range mathematically has fewer combinations than count
    if (!chosen) {
      chosen = generateCandidateForOp(
        op,
        min,
        max,
        config.noNegatives,
        config.wholeDivisionOnly,
        divPool,
        rand
      );
    }

    usedCanonical.add(problemCanonicalKey(op, chosen.a, chosen.b));
    usedExact.add(problemExactKey(op, chosen.a, chosen.b));

    problems.push({
      index: i + 1,
      op,
      symbol: OP_SYMBOLS[op],
      a: chosen.a,
      b: chosen.b,
      answerText: chosen.answerText,
    });
  }

  return problems;
}

export interface MathPaperMetrics {
  widthPt: number;
  heightPt: number;
  widthPx300: number;
  heightPx300: number;
}

export function getMathPaperMetrics(paperSize: PaperSize): MathPaperMetrics {
  if (paperSize === 'a4') {
    return { widthPt: 595.28, heightPt: 841.89, widthPx300: 2480, heightPx300: 3508 };
  }
  return { widthPt: 612, heightPt: 792, widthPx300: 2550, heightPx300: 3300 };
}

function getGridShape(
  count: MathProblemCount,
  layout: MathProblemLayout
): { cols: number; rows: number } {
  if (layout === 'vertical') {
    switch (count) {
      case 12:
        return { cols: 3, rows: 4 };
      case 16:
        return { cols: 4, rows: 4 };
      case 20:
        return { cols: 4, rows: 5 };
      case 24:
        return { cols: 4, rows: 6 };
      case 30:
        return { cols: 5, rows: 6 };
    }
  }

  // Horizontal layout: 2 generous columns so every equation & answer box has ample writing room
  switch (count) {
    case 12:
      return { cols: 2, rows: 6 };
    case 16:
      return { cols: 2, rows: 8 };
    case 20:
      return { cols: 2, rows: 10 };
    case 24:
      return { cols: 2, rows: 12 };
    case 30:
      return { cols: 2, rows: 15 };
  }
}

/**
 * Renders the printable math worksheet (or Answer Key) onto any canvas at any resolution.
 * Shared 1:1 across live preview, 300 DPI PDF export, and native printing.
 */
export function renderMathPageToCanvas(
  canvas: HTMLCanvasElement,
  problems: MathProblem[],
  config: MathWorksheetConfig,
  showAnswerKey: boolean,
  targetLongSidePx: number
): void {
  const metrics = getMathPaperMetrics(config.paperSize);
  const aspect = metrics.widthPx300 / metrics.heightPx300;
  const rawH = Math.round(targetLongSidePx);
  const rawW = Math.round(targetLongSidePx * aspect);
  const { width: w, height: h } = clampCanvasDimensions(rawW, rawH);

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const s = h / metrics.heightPx300;
  const u = (metrics.heightPx300 / 3300) * s; // normalized to US Letter 3300px height

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const marginX = Math.round(165 * u);
  let cursorY = Math.round(150 * u);
  const contentW = w - marginX * 2;

  const printed = getMathLocalePack(config.language || 'en').printed;

  // 1. Optional Name, Date & Score Header Line (student worksheet only; omitted on Teacher Answer Key)
  if (config.showNameDateScore && !showAnswerKey) {
    const labelSize = Math.round(38 * u);
    ctx.font = `700 ${labelSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#1E293B';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    const lineY = cursorY + Math.round(40 * u);
    const gap = Math.round(44 * u);

    const nameLabel = printed.nameLabel;
    const dateLabel = printed.dateLabel;
    const scoreLabel = printed.scoreLabel;
    const scoreTotalText = `/ ${problems.length}`;

    const nameLabelW = ctx.measureText(nameLabel).width;
    const dateLabelW = ctx.measureText(dateLabel).width;
    const scoreLabelW = ctx.measureText(scoreLabel).width;
    const scoreTotalW = ctx.measureText(scoreTotalText).width;

    const scoreBlockW = scoreLabelW + Math.round(135 * u) + scoreTotalW;
    const dateBlockW = Math.round(contentW * 0.23);
    const nameBlockW = Math.max(Math.round(contentW * 0.26), contentW - dateBlockW - scoreBlockW - gap * 2);

    const nameStart = marginX;
    const dateStart = nameStart + nameBlockW + gap;
    const scoreStart = dateStart + dateBlockW + gap;

    ctx.fillText(nameLabel, nameStart, lineY);
    ctx.fillText(dateLabel, dateStart, lineY);
    ctx.fillText(scoreLabel, scoreStart, lineY);

    ctx.textAlign = 'right';
    ctx.fillText(scoreTotalText, marginX + contentW, lineY);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = Math.max(1, 2.6 * u);
    const ruleY = lineY + Math.round(6 * u);
    ctx.beginPath();
    // Name line
    ctx.moveTo(nameStart + nameLabelW + Math.round(16 * u), ruleY);
    ctx.lineTo(nameStart + nameBlockW, ruleY);
    // Date line
    ctx.moveTo(dateStart + dateLabelW + Math.round(16 * u), ruleY);
    ctx.lineTo(dateStart + dateBlockW, ruleY);
    // Score blank line
    ctx.moveTo(scoreStart + scoreLabelW + Math.round(16 * u), ruleY);
    ctx.lineTo(marginX + contentW - scoreTotalW - Math.round(14 * u), ruleY);
    ctx.stroke();

    cursorY += Math.round(98 * u);
  }

  // 2. Worksheet Title (wraps cleanly onto up to 2 lines without horizontal squishing)
  const baseTitle = config.title.trim() || printed.defaultTitle;
  const displayTitle = showAnswerKey
    ? `${baseTitle} — ${printed.answerKeyBadge}`
    : baseTitle;
  const titleMetrics = drawWrappedTitle(ctx, {
    text: displayTitle,
    centerX: w / 2,
    topY: cursorY,
    maxWidth: contentW,
    baseFontSize: Math.round(68 * u),
    minFontSize: Math.round(44 * u),
    fontWeight: 800,
    color: showAnswerKey ? '#E63946' : '#0F1E36',
    maxLines: 2,
    lineHeightRatio: 1.18,
  });
  cursorY += titleMetrics.totalHeight + Math.round(18 * u);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Subtitle instruction line
  const subSize = Math.round(33 * u);
  ctx.font = `600 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#64748B';
  const subtitle = showAnswerKey
    ? printed.answerKeySubtitle
    : printed.worksheetSubtitle;
  ctx.fillText(subtitle, w / 2, cursorY + Math.round(28 * u), contentW);
  cursorY += Math.round(62 * u);

  // Hairline rule under header
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = Math.max(1, 2.5 * u);
  ctx.beginPath();
  ctx.moveTo(marginX, cursorY);
  ctx.lineTo(marginX + contentW, cursorY);
  ctx.stroke();
  cursorY += Math.round(48 * u);

  // 3. Problem Grid
  const footerClearance = Math.round(175 * u);
  const gridTop = cursorY;
  const gridHeight = Math.max(400 * u, h - footerClearance - gridTop);
  const { cols, rows } = getGridShape(config.problemCount, config.layout);
  const cellW = contentW / cols;
  const cellH = gridHeight / rows;

  if (config.layout === 'vertical') {
    // Compute crisp typography scaling based on cell dimensions and digit length
    const maxDigits = Math.max(
      2,
      ...problems.map((p) =>
        Math.max(String(p.a).length, String(p.b).length, p.answerText.length)
      )
    );
    const digitScale = maxDigits >= 5 ? 0.78 : maxDigits === 4 ? 0.88 : 1;
    const numFontSize = Math.round(
      Math.min(cellH * 0.205, cellW * 0.21, 92 * u) * digitScale
    );
    const idxFontSize = Math.max(11, Math.round(numFontSize * 0.38));

    for (let i = 0; i < problems.length; i++) {
      const p = problems[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellX = marginX + col * cellW;
      const cellY = gridTop + row * cellH;

      // Problem number at top-left of cell
      ctx.font = `700 ${idxFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${p.index}.`, cellX + cellW * 0.08, cellY + cellH * 0.07);

      // Stacked arithmetic block centered horizontally in cell
      ctx.font = `700 ${numFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      const aStr = String(p.a);
      const bStr = String(p.b);
      const aW = ctx.measureText(aStr).width;
      const bW = ctx.measureText(bStr).width;
      const ansW = showAnswerKey ? ctx.measureText(p.answerText).width : 0;
      const opW = ctx.measureText(p.symbol).width;
      const maxValW = Math.max(aW, bW, ansW, numFontSize * 1.15);
      const blockW = Math.min(cellW * 0.72, opW + numFontSize * 0.45 + maxValW + numFontSize * 0.2);

      const blockLeft = cellX + (cellW - blockW) / 2;
      const blockRight = blockLeft + blockW - numFontSize * 0.08;

      const topY = cellY + cellH * 0.29;
      const botY = topY + numFontSize * 1.15;
      const barY = botY + numFontSize * 0.26;
      const ansY = barY + numFontSize * 1.02;

      // Top operand
      ctx.fillStyle = '#0F1E36';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(aStr, blockRight, topY);

      // Operator on left of second line
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'left';
      ctx.fillText(p.symbol, blockLeft + numFontSize * 0.05, botY);

      // Bottom operand
      ctx.fillStyle = '#0F1E36';
      ctx.textAlign = 'right';
      ctx.fillText(bStr, blockRight, botY);

      // Clean horizontal answer line
      ctx.strokeStyle = '#0F1E36';
      ctx.lineWidth = Math.max(1.5, numFontSize * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(blockLeft, barY);
      ctx.lineTo(blockRight + numFontSize * 0.08, barY);
      ctx.stroke();

      // Answer Key red solution directly below the bar
      if (showAnswerKey) {
        ctx.font = `800 ${numFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = '#E63946';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(p.answerText, blockRight, ansY, blockW);
      }
    }
  } else {
    // Horizontal inline layout: "1.   14  +  8  =  [     ]"
    const colGap = Math.round(90 * u);
    const colW = (contentW - colGap * (cols - 1)) / cols;
    const eqFontSize = Math.round(
      Math.min(cellH * 0.44, colW * 0.072, 62 * u)
    );
    const idxFontSize = Math.max(11, Math.round(eqFontSize * 0.62));
    const boxH = Math.round(Math.min(cellH * 0.66, eqFontSize * 1.55));
    const boxW = Math.round(Math.min(colW * 0.3, eqFontSize * 3.7));
    const boxRadius = Math.round(12 * u);

    // Subtle vertical center divider between the 2 columns
    if (cols === 2) {
      ctx.strokeStyle = '#F1F5F9';
      ctx.lineWidth = Math.max(1, 2 * u);
      ctx.beginPath();
      ctx.moveTo(w / 2, gridTop + Math.round(10 * u));
      ctx.lineTo(w / 2, gridTop + gridHeight - Math.round(10 * u));
      ctx.stroke();
    }

    for (let i = 0; i < problems.length; i++) {
      const p = problems[i];
      // Fill top-to-bottom per column (natural reading order on math sheets: 1–10 left, 11–20 right)
      const col = Math.floor(i / rows);
      const row = i % rows;
      const xStart = marginX + col * (colW + colGap);
      const centerY = gridTop + (row + 0.5) * cellH;

      // Index number
      const idxGutter = Math.round(78 * u);
      ctx.font = `700 ${idxFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${p.index}.`, xStart + idxGutter - Math.round(18 * u), centerY);

      // Equation text
      const eqText = `${p.a}  ${p.symbol}  ${p.b}  =`;
      const boxX = xStart + colW - boxW;
      const eqMaxW = Math.max(80 * u, boxX - (xStart + idxGutter) - Math.round(24 * u));

      ctx.font = `700 ${eqFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = '#0F1E36';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(eqText, xStart + idxGutter, centerY, eqMaxW);

      // Blank Answer Box
      const boxY = centerY - boxH / 2;
      ctx.save();
      ctx.fillStyle = showAnswerKey ? '#FEF2F2' : '#FFFFFF';
      ctx.strokeStyle = showAnswerKey ? '#FCA5A5' : '#64748B';
      ctx.lineWidth = Math.max(1.2, 2.6 * u);
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, boxRadius);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (showAnswerKey) {
        ctx.font = `800 ${Math.round(eqFontSize * 0.94)}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = '#E63946';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.answerText, boxX + boxW / 2, centerY + Math.round(2 * u), boxW - Math.round(16 * u));
      }
    }
  }

  // 4. Subtle Clorzilla Footer Watermark
  const footerSize = Math.round(28 * u);
  ctx.font = `600 ${footerSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#94A3B8';
  ctx.textBaseline = 'alphabetic';
  const footerY = h - Math.round(100 * u);

  ctx.textAlign = 'left';
  ctx.fillText(`clorzilla.com  •  ${printed.footerSubtitle}`, marginX, footerY);

  ctx.textAlign = 'right';
  const paperTag = config.paperSize === 'a4' ? 'A4' : 'US Letter';
  const pageTag = showAnswerKey ? `${printed.answerKeyBadge}  •  ` : '';
  ctx.fillText(`${pageTag}${paperTag} • 300 DPI`, w - marginX, footerY);

  ctx.restore();
}

async function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await canvasToPngBlob(canvas);
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Exports a crisp 300 DPI PDF (1 page for worksheet only, or 2 pages with Answer Key as Page 2).
 */
export async function generateMathPdfBytes(
  problems: MathProblem[],
  config: MathWorksheetConfig
): Promise<Uint8Array> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const metrics = getMathPaperMetrics(config.paperSize);
  const printed = getMathLocalePack(config.language || 'en').printed;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(config.title.trim() || printed.defaultTitle);
  pdfDoc.setAuthor('Clorzilla (clorzilla.com)');
  pdfDoc.setSubject(printed.pdfSubject);
  pdfDoc.setCreator(printed.pdfCreator);

  const offscreen = document.createElement('canvas');
  const pagesToRender = config.includeAnswerKey ? [false, true] : [false];

  try {
    for (const isAnswerKey of pagesToRender) {
      renderMathPageToCanvas(offscreen, problems, config, isAnswerKey, metrics.heightPx300);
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
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }

  return pdfDoc.save();
}

/**
 * Generates a crisp 300 DPI PNG blob of either the Math Worksheet or Answer Key view.
 */
export async function generateMathPngBlob(
  problems: MathProblem[],
  config: MathWorksheetConfig,
  showAnswerKey: boolean
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const metrics = getMathPaperMetrics(config.paperSize);
  const offscreen = document.createElement('canvas');
  try {
    renderMathPageToCanvas(offscreen, problems, config, showAnswerKey, metrics.heightPx300);
    return await canvasToPngBlob(offscreen);
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }
}

/**
 * Prints the math worksheet (and optionally Answer Key as Page 2) cleanly via hidden iframe.
 */
export async function printMathWorksheet(
  problems: MathProblem[],
  config: MathWorksheetConfig,
  printPages: boolean[]
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore
    }
  }

  const metrics = getMathPaperMetrics(config.paperSize);
  const offscreen = document.createElement('canvas');
  const printLongSide = Math.min(2400, metrics.heightPx300);
  const dataUrls: string[] = [];

  for (const isAnswerKey of printPages) {
    renderMathPageToCanvas(offscreen, problems, config, isAnswerKey, printLongSide);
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

  doc.title = `${config.title.trim() || 'Math Practice Worksheet'} - clorzilla.com`;
  const style = doc.createElement('style');
  const pageSizeCss = `${config.paperSize === 'a4' ? 'A4' : 'letter'} portrait`;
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
    img.alt = `Math worksheet page ${i + 1}`;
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
