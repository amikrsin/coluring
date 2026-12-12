import { PDFDocument, PDFFont, StandardFonts, rgb } from 'pdf-lib';
import { Locale } from '../types';
import { getLinedPaperLocalePack } from '../data/lined-paper-i18n';
import { truncateToMaxWidth } from './canvas-text';
import { canvasToPngBlob, clampCanvasDimensions } from './download-file';

export type LinedPaperTemplateId =
  | 'wide-ruled'
  | 'college-ruled'
  | 'primary-writing'
  | 'kindergarten-writing'
  | 'graph-paper'
  | 'dot-grid'
  | 'cornell-notes'
  | 'music-manuscript'
  | 'engineering-grid';

export type LinedPaperSize = 'a4' | 'letter' | 'legal';
export type LinedPaperOrientation = 'portrait' | 'landscape';
export type LinedPageCount = 1 | 2 | 3 | 5 | 10;

export interface LinedPaperConfig {
  language: Locale;
  template: LinedPaperTemplateId;
  paperSize: LinedPaperSize;
  orientation: LinedPaperOrientation;
  /** Physical spacing / grid size in millimeters (ruler-exact) */
  spacingMm: number;
  /** Margin offset in CSS 96-DPI px (0 to 250; 0 hides vertical margin line) */
  marginOffsetPx: number;
  lineColor: string;
  marginColor: string;
  leftHeader: string;
  rightHeader: string;
  footerText: string;
  includePageNumbers: boolean;
  pageCount: LinedPageCount;
}

export interface LinedPaperTemplateMeta {
  id: LinedPaperTemplateId;
  label: string;
  spacingLabel: string;
  bestFor: string;
  defaultSpacingMm: number;
  minSpacingMm: number;
  maxSpacingMm: number;
  stepMm: number;
  spacingControlLabel: string;
  defaultMarginOffsetPx: number;
  defaultLineColor: string;
  defaultMarginColor: string;
}

export const PX_PER_MM_96DPI = 96 / 25.4; // 3.7795275590551185
export const PT_PER_MM = 72 / 25.4; // 2.834645669291339
export const PX_PER_MM_300DPI = 300 / 25.4; // 11.811023622047244

export const LINED_PAPER_TEMPLATES: LinedPaperTemplateMeta[] = [
  {
    id: 'wide-ruled',
    label: 'Wide Ruled (8.7mm)',
    spacingLabel: '8.7 mm (11/32 in)',
    bestFor: 'Elementary students, larger handwriting & everyday notes',
    defaultSpacingMm: 8.7,
    minSpacingMm: 4.5,
    maxSpacingMm: 18,
    stepMm: 0.1,
    spacingControlLabel: 'Line Spacing',
    defaultMarginOffsetPx: 112,
    defaultLineColor: '#BDD8F6',
    defaultMarginColor: '#F299A1',
  },
  {
    id: 'college-ruled',
    label: 'College Ruled (7.1mm)',
    spacingLabel: '7.1 mm (9/32 in)',
    bestFor: 'Middle school, high school, university & compact note-taking',
    defaultSpacingMm: 7.1,
    minSpacingMm: 4.5,
    maxSpacingMm: 16,
    stepMm: 0.1,
    spacingControlLabel: 'Line Spacing',
    defaultMarginOffsetPx: 112,
    defaultLineColor: '#BDD8F6',
    defaultMarginColor: '#F299A1',
  },
  {
    id: 'primary-writing',
    label: 'Primary Writing Paper (12.6mm 3-line)',
    spacingLabel: '12.6 mm (1/2 in, 3-line)',
    bestFor: 'Grades 1–2 handwriting practice with dashed midline guides',
    defaultSpacingMm: 12.6,
    minSpacingMm: 8,
    maxSpacingMm: 22,
    stepMm: 0.2,
    spacingControlLabel: 'Row Height (Top to Baseline)',
    defaultMarginOffsetPx: 0,
    defaultLineColor: '#64748B',
    defaultMarginColor: '#E63946',
  },
  {
    id: 'kindergarten-writing',
    label: 'Kindergarten Writing (16.8mm 3-line)',
    spacingLabel: '16.8 mm (5/8 in, 3-line)',
    bestFor: 'Preschool & Kindergarten big-letter tracing and beginner writing',
    defaultSpacingMm: 16.8,
    minSpacingMm: 10,
    maxSpacingMm: 26,
    stepMm: 0.2,
    spacingControlLabel: 'Row Height (Top to Baseline)',
    defaultMarginOffsetPx: 0,
    defaultLineColor: '#64748B',
    defaultMarginColor: '#E63946',
  },
  {
    id: 'graph-paper',
    label: 'Graph Paper (5mm grid)',
    spacingLabel: '5.0 mm square grid',
    bestFor: 'Math graphing, coordinate geometry, pixel art & floor plans',
    defaultSpacingMm: 5.0,
    minSpacingMm: 2.5,
    maxSpacingMm: 15,
    stepMm: 0.5,
    spacingControlLabel: 'Grid Square Size',
    defaultMarginOffsetPx: 0,
    defaultLineColor: '#94A3B8',
    defaultMarginColor: '#64748B',
  },
  {
    id: 'dot-grid',
    label: 'Dot Grid Paper (5mm dots)',
    spacingLabel: '5.0 mm dot matrix',
    bestFor: 'Bullet journaling, UI wireframing, calligraphy & clean sketching',
    defaultSpacingMm: 5.0,
    minSpacingMm: 3,
    maxSpacingMm: 15,
    stepMm: 0.5,
    spacingControlLabel: 'Dot Spacing',
    defaultMarginOffsetPx: 0,
    defaultLineColor: '#94A3B8',
    defaultMarginColor: '#F199A5',
  },
  {
    id: 'cornell-notes',
    label: 'Cornell Notes Layout',
    spacingLabel: '7.1 mm notes + Cue & Summary',
    bestFor: 'Structured lectures, exam revision & active study summaries',
    defaultSpacingMm: 7.1,
    minSpacingMm: 5,
    maxSpacingMm: 14,
    stepMm: 0.1,
    spacingControlLabel: 'Notes Line Spacing',
    defaultMarginOffsetPx: 220,
    defaultLineColor: '#94B8E5',
    defaultMarginColor: '#475569',
  },
  {
    id: 'music-manuscript',
    label: 'Music Manuscript',
    spacingLabel: '10.0 mm 5-line staves',
    bestFor: 'Music composition, ear training, guitar tabs & theory homework',
    defaultSpacingMm: 10.0,
    minSpacingMm: 6,
    maxSpacingMm: 16,
    stepMm: 0.5,
    spacingControlLabel: 'Staff Height',
    defaultMarginOffsetPx: 0,
    defaultLineColor: '#334155',
    defaultMarginColor: '#94A3B8',
  },
  {
    id: 'engineering-grid',
    label: 'Engineering Grid',
    spacingLabel: '5.0 mm grid (25 mm major)',
    bestFor: 'Technical calculations, physics homework & CAD-style sketches',
    defaultSpacingMm: 5.0,
    minSpacingMm: 2.5,
    maxSpacingMm: 12,
    stepMm: 0.5,
    spacingControlLabel: 'Minor Grid Size',
    defaultMarginOffsetPx: 0,
    defaultLineColor: '#5EA382',
    defaultMarginColor: '#2A7B5B',
  },
];

export function getTemplateMeta(id: LinedPaperTemplateId): LinedPaperTemplateMeta {
  return (
    LINED_PAPER_TEMPLATES.find((t) => t.id === id) || LINED_PAPER_TEMPLATES[0]
  );
}

export const DEFAULT_LINED_PAPER_CONFIG: LinedPaperConfig = {
  language: 'en',
  template: 'wide-ruled',
  paperSize: 'letter',
  orientation: 'portrait',
  spacingMm: 8.7,
  marginOffsetPx: 112,
  lineColor: '#BDD8F6',
  marginColor: '#F299A1',
  leftHeader: '',
  rightHeader: '',
  footerText: '',
  includePageNumbers: true,
  pageCount: 1,
};

export interface PhysicalPaperDimensions {
  widthMm: number;
  heightMm: number;
  widthPt: number;
  heightPt: number;
  widthPx300: number;
  heightPx300: number;
  label: string;
}

export function getPhysicalPaperDimensions(
  paperSize: LinedPaperSize,
  orientation: LinedPaperOrientation
): PhysicalPaperDimensions {
  let baseWmm = 215.9;
  let baseHmm = 279.4;
  let label = 'US Letter';

  if (paperSize === 'a4') {
    baseWmm = 210;
    baseHmm = 297;
    label = 'A4';
  } else if (paperSize === 'legal') {
    baseWmm = 215.9;
    baseHmm = 355.6;
    label = 'US Legal';
  }

  const widthMm = orientation === 'landscape' ? baseHmm : baseWmm;
  const heightMm = orientation === 'landscape' ? baseWmm : baseHmm;

  return {
    widthMm,
    heightMm,
    widthPt: widthMm * PT_PER_MM,
    heightPt: heightMm * PT_PER_MM,
    widthPx300: Math.round(widthMm * PX_PER_MM_300DPI),
    heightPx300: Math.round(heightMm * PX_PER_MM_300DPI),
    label,
  };
}

/**
 * Abstract vector drawing surface in physical millimeters (origin at top-left of page).
 * Both the HTML5 Canvas renderer AND the native vector PDF renderer implement this exact
 * interface, guaranteeing 100% visual parity and ruler-exact 100% Actual Size printing!
 */
interface VectorPageDrawer {
  line(
    x1Mm: number,
    y1Mm: number,
    x2Mm: number,
    y2Mm: number,
    colorHex: string,
    widthMm: number,
    dashMm?: number[],
    opacity?: number
  ): void;
  rect(
    xMm: number,
    yMm: number,
    wMm: number,
    hMm: number,
    colorHex: string,
    widthMm: number,
    opacity?: number
  ): void;
  dot(cxMm: number, cyMm: number, radiusMm: number, colorHex: string, opacity?: number): void;
  text(
    value: string,
    xMm: number,
    yMm: number,
    sizePt: number,
    colorHex: string,
    align: 'left' | 'center' | 'right',
    bold?: boolean,
    maxWidthMm?: number
  ): void;
}

function parseHexToRgb01(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '#64748B').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0.4, g: 0.45, b: 0.55 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

function isWinAnsiSafe(input: string): boolean {
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    const isAscii = code >= 0x20 && code <= 0x7e;
    const isLatin1 = code >= 0xa0 && code <= 0xff;
    if (!isAscii && !isLatin1) return false;
  }
  return true;
}

function sanitizePdfTextFallback(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

interface RasterizedPdfText {
  pngBytes: Uint8Array;
  widthPt: number;
  heightPt: number;
  baselineFromBottomPt: number;
}

function truncatePdfFontText(
  font: PDFFont,
  text: string,
  sizePt: number,
  maxWidthPt?: number
): string {
  const trimmed = text.trim();
  if (!trimmed || !maxWidthPt || maxWidthPt <= 0) return trimmed;
  if (font.widthOfTextAtSize(trimmed, sizePt) <= maxWidthPt) return trimmed;
  const ellipsis = '...';
  const ellipsisW = font.widthOfTextAtSize(ellipsis, sizePt);
  if (ellipsisW >= maxWidthPt) return ellipsis;
  const chars = Array.from(trimmed);
  let low = 0;
  let high = chars.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const slice = chars.slice(0, mid).join('').trimEnd();
    if (font.widthOfTextAtSize(slice, sizePt) + ellipsisW <= maxWidthPt) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return `${chars.slice(0, low).join('').trimEnd()}${ellipsis}`;
}

async function renderUnicodeTextToPng(
  text: string,
  sizePt: number,
  colorHex: string,
  bold: boolean,
  maxWidthPt?: number
): Promise<RasterizedPdfText | null> {
  if (typeof document === 'undefined') return null;
  const pxPerPt = 300 / 72; // Crisp 300 DPI text overlay
  const fontPx = Math.max(12, sizePt * pxPerPt);
  const fontSpec = `${bold ? 700 : 500} ${fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.font = fontSpec;
  const fittedText =
    maxWidthPt && maxWidthPt > 0
      ? truncateToMaxWidth(ctx, text, maxWidthPt * pxPerPt)
      : text;
  if (!fittedText) return null;

  const metrics = ctx.measureText(fittedText);
  const padPx = Math.ceil(fontPx * 0.25);
  const ascentPx = Math.ceil(
    metrics.actualBoundingBoxAscent > 0 ? metrics.actualBoundingBoxAscent : fontPx * 0.85
  );
  const descentPx = Math.ceil(
    metrics.actualBoundingBoxDescent > 0 ? metrics.actualBoundingBoxDescent : fontPx * 0.28
  );
  const textW = Math.ceil(metrics.width);
  if (textW <= 0) return null;

  const canvasW = textW + padPx * 2;
  const canvasH = ascentPx + descentPx + padPx * 2;
  canvas.width = canvasW;
  canvas.height = canvasH;

  ctx.font = fontSpec;
  ctx.fillStyle = colorHex;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const baselineY = padPx + ascentPx;
  ctx.fillText(fittedText, padPx, baselineY);

  try {
    const blob = await canvasToPngBlob(canvas);
    const pngBytes = new Uint8Array(await blob.arrayBuffer());

    return {
      pngBytes,
      widthPt: canvasW / pxPerPt,
      heightPt: canvasH / pxPerPt,
      baselineFromBottomPt: (canvasH - baselineY) / pxPerPt,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Shared physical-millimeter geometry generator for all 9 templates.
 */
function drawLinedPaperGeometry(
  drawer: VectorPageDrawer,
  config: LinedPaperConfig,
  pageNumber: number,
  totalPages: number
): void {
  const dims = getPhysicalPaperDimensions(config.paperSize, config.orientation);
  const W = dims.widthMm;
  const H = dims.heightMm;

  const spacing = Math.max(2, Math.min(30, config.spacingMm));
  const marginX = Math.max(0, Math.min(W * 0.48, config.marginOffsetPx / PX_PER_MM_96DPI));
  const lineColor = config.lineColor || '#94B8E5';
  const marginColor = config.marginColor || '#F199A5';

  const hasCustomHeader = Boolean(config.leftHeader.trim() || config.rightHeader.trim());
  const hasFooterContent = Boolean(config.footerText.trim() || config.includePageNumbers);

  const sidePad = 12; // 12mm outer print-safe padding for framed/header elements
  const printableW = Math.max(40, W - sidePad * 2);
  const topHeaderY = 12.5;
  const bottomFooterY = H - 8.5;

  // 1. Optional Custom Left / Right Headers (each strictly constrained < 48% when both exist so they never collide)
  if (hasCustomHeader) {
    const leftText = config.leftHeader.trim();
    const rightText = config.rightHeader.trim();
    const headerMaxW = leftText && rightText ? printableW * 0.46 : printableW;
    if (leftText) {
      drawer.text(leftText, sidePad, topHeaderY, 10, '#1E293B', 'left', true, headerMaxW);
    }
    if (rightText) {
      drawer.text(rightText, W - sidePad, topHeaderY, 10, '#1E293B', 'right', true, headerMaxW);
    }
  }

  // 2. Template-specific physical-mm geometry
  if (config.template === 'wide-ruled' || config.template === 'college-ruled') {
    const topStart = hasCustomHeader ? 24 : 25;
    const bottomLimit = hasFooterContent ? H - 17.5 : H - 13;

    for (let y = topStart; y <= bottomLimit + 0.01; y += spacing) {
      drawer.line(0, y, W, y, lineColor, 0.28);
    }

    if (marginX > 0) {
      drawer.line(marginX, 0, marginX, H, marginColor, 0.36);
    }
  } else if (
    config.template === 'primary-writing' ||
    config.template === 'kindergarten-writing'
  ) {
    const topStart = hasCustomHeader ? 22 : 18;
    const bottomLimit = hasFooterContent ? H - 15 : H - 14;
    const leftEdge = Math.max(sidePad, marginX > 0 ? marginX : sidePad);
    const rightEdge = W - sidePad;
    // Band height = spacing (top solid -> dashed midline -> solid baseline), plus clean descender gap
    const descenderGap = Math.max(4.5, spacing * 0.42);
    const stride = spacing + descenderGap;

    for (let y = topStart; y + spacing <= bottomLimit + 0.01; y += stride) {
      const midY = y + spacing / 2;
      const baseY = y + spacing;
      // Top solid line
      drawer.line(leftEdge, y, rightEdge, y, lineColor, 0.32);
      // Dashed midline (slightly accented for kids' lowercase x-height)
      drawer.line(leftEdge, midY, rightEdge, midY, lineColor, 0.26, [2.2, 1.8], 0.85);
      // Solid baseline (slightly bolder so letters sit clearly on it)
      drawer.line(leftEdge, baseY, rightEdge, baseY, marginColor, 0.38);
    }

    if (marginX > 0) {
      drawer.line(marginX, 0, marginX, H, marginColor, 0.32, undefined, 0.75);
    }
  } else if (config.template === 'graph-paper') {
    const padX = 10;
    const topY = hasCustomHeader ? 19 : 10;
    const botY = hasFooterContent ? H - 15 : H - 10;

    const usableW = W - padX * 2;
    const usableH = botY - topY;
    const cols = Math.max(1, Math.floor(usableW / spacing));
    const rows = Math.max(1, Math.floor(usableH / spacing));
    const gridW = cols * spacing;
    const gridH = rows * spacing;
    const startX = (W - gridW) / 2;
    const startY = topY + (usableH - gridH) / 2;

    for (let c = 0; c <= cols; c++) {
      const x = startX + c * spacing;
      const isMajor = c % 5 === 0;
      drawer.line(
        x,
        startY,
        x,
        startY + gridH,
        lineColor,
        isMajor ? 0.32 : 0.16,
        undefined,
        isMajor ? 0.9 : 0.55
      );
    }
    for (let r = 0; r <= rows; r++) {
      const y = startY + r * spacing;
      const isMajor = r % 5 === 0;
      drawer.line(
        startX,
        y,
        startX + gridW,
        y,
        lineColor,
        isMajor ? 0.32 : 0.16,
        undefined,
        isMajor ? 0.9 : 0.55
      );
    }

    if (marginX > 0) {
      drawer.line(marginX, startY, marginX, startY + gridH, marginColor, 0.38);
    }
  } else if (config.template === 'dot-grid') {
    const padX = 10;
    const topY = hasCustomHeader ? 19 : 10;
    const botY = hasFooterContent ? H - 15 : H - 10;

    const usableW = W - padX * 2;
    const usableH = botY - topY;
    const cols = Math.max(1, Math.floor(usableW / spacing));
    const rows = Math.max(1, Math.floor(usableH / spacing));
    const gridW = cols * spacing;
    const gridH = rows * spacing;
    const startX = (W - gridW) / 2;
    const startY = topY + (usableH - gridH) / 2;
    const dotRadius = Math.max(0.28, Math.min(0.55, spacing * 0.075));

    for (let r = 0; r <= rows; r++) {
      const y = startY + r * spacing;
      for (let c = 0; c <= cols; c++) {
        const x = startX + c * spacing;
        drawer.dot(x, y, dotRadius, lineColor, 0.9);
      }
    }

    if (marginX > 0) {
      drawer.line(marginX, startY, marginX, startY + gridH, marginColor, 0.32, undefined, 0.85);
    }
  } else if (config.template === 'cornell-notes') {
    const frameX = 12;
    const frameW = W - frameX * 2;
    const headerTop = hasCustomHeader ? 18 : 12;
    const headerBottom = headerTop + 20;
    const summaryHeight = Math.min(52, H * 0.19);
    const frameBottom = hasFooterContent ? H - 15 : H - 12;
    const summaryTop = frameBottom - summaryHeight;

    // Outer Cornell frame
    drawer.rect(frameX, headerTop, frameW, frameBottom - headerTop, marginColor, 0.45);
    // Header divider
    drawer.line(frameX, headerBottom, frameX + frameW, headerBottom, marginColor, 0.45);
    // Summary divider
    drawer.line(frameX, summaryTop, frameX + frameW, summaryTop, marginColor, 0.45);

    const printed = getLinedPaperLocalePack(config.language || 'en').printed;

    // Header sub-labels (when no custom header occupies the box, give localized Topic / Course prompts)
    drawer.text(printed.cornellTopicLabel, frameX + 3, headerTop + 5.2, 7.5, '#64748B', 'left', true);
    drawer.text(printed.cornellClassDateLabel, frameX + frameW * 0.68, headerTop + 5.2, 7.5, '#64748B', 'left', true);
    drawer.line(
      frameX + frameW * 0.65,
      headerTop,
      frameX + frameW * 0.65,
      headerBottom,
      marginColor,
      0.3,
      undefined,
      0.7
    );

    // Cue column vertical divider controlled by Margin Offset slider (if 0, hides vertical divider)
    const cueX =
      marginX > 0 ? Math.max(frameX + 20, Math.min(frameX + frameW * 0.5, marginX)) : 0;
    if (cueX > 0) {
      drawer.line(cueX, headerBottom, cueX, summaryTop, marginColor, 0.45);
      drawer.text(printed.cornellCuesLabel, frameX + 3, headerBottom + 5.2, 7.2, '#64748B', 'left', true);
      drawer.text(printed.cornellNotesLabel, cueX + 3.5, headerBottom + 5.2, 7.2, '#64748B', 'left', true);
    } else {
      drawer.text(printed.cornellNotesLabel, frameX + 3, headerBottom + 5.2, 7.2, '#64748B', 'left', true);
    }

    // Ruled lines inside Notes area
    const notesStartX = cueX > 0 ? cueX : frameX;
    for (let y = headerBottom + Math.max(9, spacing); y < summaryTop - 1.5; y += spacing) {
      drawer.line(notesStartX, y, frameX + frameW, y, lineColor, 0.24);
    }

    // Summary box label + ruled lines
    drawer.text(printed.cornellSummaryLabel, frameX + 3, summaryTop + 5.2, 7.5, '#64748B', 'left', true);
    for (let y = summaryTop + Math.max(9.5, spacing); y < frameBottom - 1.5; y += spacing) {
      drawer.line(frameX, y, frameX + frameW, y, lineColor, 0.24);
    }
  } else if (config.template === 'music-manuscript') {
    const leftX = Math.max(15, marginX > 0 ? marginX : 15);
    const rightX = W - 15;
    const topStart = hasCustomHeader ? 24 : 20;
    const bottomLimit = hasFooterContent ? H - 16 : H - 15;

    // 5 horizontal staff lines spanning total height = spacing (lineGap = spacing / 4)
    const lineGap = spacing / 4;
    const staffGap = Math.max(9.5, spacing * 1.12);
    const stride = spacing + staffGap;

    for (let y = topStart; y + spacing <= bottomLimit + 0.01; y += stride) {
      for (let i = 0; i < 5; i++) {
        const ly = y + i * lineGap;
        drawer.line(leftX, ly, rightX, ly, lineColor, 0.24);
      }
      // Crisp start and end barlines closing each staff
      drawer.line(leftX, y, leftX, y + spacing, lineColor, 0.35);
      drawer.line(rightX, y, rightX, y + spacing, lineColor, 0.35);
    }

    if (marginX > 0) {
      drawer.line(marginX, topStart, marginX, bottomLimit, marginColor, 0.3, undefined, 0.65);
    }
  } else if (config.template === 'engineering-grid') {
    const frameX = 12;
    const frameW = W - frameX * 2;
    const topY = hasCustomHeader ? 18 : 12;
    const headerBandH = 11;
    const gridTop = topY + headerBandH;
    const frameBottom = hasFooterContent ? H - 15 : H - 12;
    const gridAvailH = frameBottom - gridTop;

    const cols = Math.max(5, Math.floor(frameW / spacing));
    const rows = Math.max(5, Math.floor(gridAvailH / spacing));
    const gridW = cols * spacing;
    const gridH = rows * spacing;
    const startX = (W - gridW) / 2;

    const printed = getLinedPaperLocalePack(config.language || 'en').printed;
    // Classic engineering pad top 3-box title strip
    drawer.rect(startX, topY, gridW, headerBandH, marginColor, 0.45);
    drawer.line(startX + gridW * 0.25, topY, startX + gridW * 0.25, gridTop, marginColor, 0.35);
    drawer.line(startX + gridW * 0.78, topY, startX + gridW * 0.78, gridTop, marginColor, 0.35);
    drawer.text(printed.engDateLabel, startX + 2.5, topY + 4.2, 6.5, marginColor, 'left', true);
    drawer.text(printed.engProjectLabel, startX + gridW * 0.25 + 2.5, topY + 4.2, 6.5, marginColor, 'left', true);
    drawer.text(printed.engSheetLabel, startX + gridW * 0.78 + 2.5, topY + 4.2, 6.5, marginColor, 'left', true);

    // Engineering grid (minor lines + bold 5-square major grid lines)
    for (let c = 0; c <= cols; c++) {
      const x = startX + c * spacing;
      const isMajor = c % 5 === 0;
      drawer.line(
        x,
        gridTop,
        x,
        gridTop + gridH,
        isMajor ? marginColor : lineColor,
        isMajor ? 0.34 : 0.14,
        undefined,
        isMajor ? 0.85 : 0.45
      );
    }
    for (let r = 0; r <= rows; r++) {
      const y = gridTop + r * spacing;
      const isMajor = r % 5 === 0;
      drawer.line(
        startX,
        y,
        startX + gridW,
        y,
        isMajor ? marginColor : lineColor,
        isMajor ? 0.34 : 0.14,
        undefined,
        isMajor ? 0.85 : 0.45
      );
    }

    // Crisp outer border around engineering grid
    drawer.rect(startX, gridTop, gridW, gridH, marginColor, 0.5);

    if (marginX > 0) {
      drawer.line(marginX, gridTop, marginX, gridTop + gridH, marginColor, 0.42);
    }
  }

  // 3. Optional Footer Text & Page Numbers (reserve dedicated right column for "Page X of Y" to prevent overlap)
  const printedFooter = getLinedPaperLocalePack(config.language || 'en').printed;
  const pageNumReserveMm = config.includePageNumbers ? 36 : 0;
  const footerMaxW = Math.max(30, printableW - pageNumReserveMm);
  if (config.footerText.trim()) {
    drawer.text(
      config.footerText.trim(),
      sidePad,
      bottomFooterY,
      8.5,
      '#64748B',
      'left',
      false,
      footerMaxW
    );
  }
  if (config.includePageNumbers) {
    const pageLabel = printedFooter.pageOf(pageNumber, totalPages);
    drawer.text(pageLabel, W - sidePad, bottomFooterY, 8.5, '#64748B', 'right', false, 32);
  }
}

/**
 * Renders a single page onto an HTML5 Canvas at exact physical paper proportions.
 * Used for both real-time Live Preview and 300 DPI PNG / Print exports.
 */
export function renderLinedPaperToCanvas(
  canvas: HTMLCanvasElement,
  config: LinedPaperConfig,
  targetLongSidePx: number,
  pageNumber = 1,
  totalPages: number = config.pageCount
): void {
  const dims = getPhysicalPaperDimensions(config.paperSize, config.orientation);
  const longSideMm = Math.max(dims.widthMm, dims.heightMm);
  const rawPxPerMm = targetLongSidePx / longSideMm;

  const rawW = Math.round(dims.widthMm * rawPxPerMm);
  const rawH = Math.round(dims.heightMm * rawPxPerMm);
  const { width: w, height: h } = clampCanvasDimensions(rawW, rawH);
  const pxPerMm = w / dims.widthMm;

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const mmToPx = (mm: number) => mm * pxPerMm;
  const ptToPx = (pt: number) => (pt / 72) * 25.4 * pxPerMm;

  const drawer: VectorPageDrawer = {
    line(x1, y1, x2, y2, colorHex, widthMm, dashMm, opacity = 1) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = colorHex;
      const strokeW = Math.max(1, mmToPx(widthMm));
      ctx.lineWidth = strokeW;
      if (dashMm && dashMm.length > 0) {
        ctx.setLineDash(dashMm.map((d) => Math.max(1, mmToPx(d))));
      }
      let px1 = mmToPx(x1);
      let py1 = mmToPx(y1);
      let px2 = mmToPx(x2);
      let py2 = mmToPx(y2);
      // Pixel-snap pure horizontal/vertical thin strokes so every ruled line renders uniformly crisp
      if (strokeW <= 2.2) {
        if (Math.abs(py1 - py2) < 0.01) {
          py1 = py2 = Math.round(py1) + 0.5;
        }
        if (Math.abs(px1 - px2) < 0.01) {
          px1 = px2 = Math.round(px1) + 0.5;
        }
      }
      ctx.beginPath();
      ctx.moveTo(px1, py1);
      ctx.lineTo(px2, py2);
      ctx.stroke();
      ctx.restore();
    },
    rect(x, y, rw, rh, colorHex, widthMm, opacity = 1) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = Math.max(0.75, mmToPx(widthMm));
      ctx.strokeRect(mmToPx(x), mmToPx(y), mmToPx(rw), mmToPx(rh));
      ctx.restore();
    },
    dot(cx, cy, radiusMm, colorHex, opacity = 1) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = colorHex;
      ctx.beginPath();
      ctx.arc(mmToPx(cx), mmToPx(cy), Math.max(0.75, mmToPx(radiusMm)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    text(value, xMm, yMm, sizePt, colorHex, align, bold = false, maxWidthMm) {
      const trimmed = value.trim();
      if (!trimmed) return;
      ctx.save();
      const fontPx = Math.max(8, ptToPx(sizePt));
      ctx.font = `${bold ? 700 : 500} ${fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = colorHex;
      ctx.textAlign = align;
      ctx.textBaseline = 'alphabetic';
      const fitted =
        maxWidthMm && maxWidthMm > 0
          ? truncateToMaxWidth(ctx, trimmed, mmToPx(maxWidthMm))
          : trimmed;
      if (fitted) {
        ctx.fillText(fitted, mmToPx(xMm), mmToPx(yMm));
      }
      ctx.restore();
    },
  };

  drawLinedPaperGeometry(drawer, config, pageNumber, totalPages);
  ctx.restore();
}

/**
 * Generates a true vector, ruler-exact multi-page PDF using pdf-lib native vector primitives.
 * Printing at "Actual Size / 100%" matches physical millimeter ruler measurements exactly.
 * Non-WinAnsi Latin-Extended Unicode text (e.g. Polish Ą Ć Ę Ł Ń Ó Ś Ź Ż, French Œ) is rendered
 * via transparent 300 DPI canvas overlays so every diacritic stays razor-sharp with zero missing glyphs.
 */
export async function generateLinedPaperPdfBytes(
  config: LinedPaperConfig
): Promise<Uint8Array> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const dims = getPhysicalPaperDimensions(config.paperSize, config.orientation);
  const langPack = getLinedPaperLocalePack(config.language || 'en');
  const localizedTemplateLabel = langPack.templates[config.template]?.label || getTemplateMeta(config.template).label;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${localizedTemplateLabel} (${dims.label})`);
  pdfDoc.setAuthor('Clorzilla (clorzilla.com)');
  pdfDoc.setSubject(langPack.printed.pdfSubject);
  pdfDoc.setCreator(langPack.printed.pdfCreator);

  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const totalPages = Math.max(1, Math.min(10, config.pageCount));

  interface DeferredUnicodeText {
    value: string;
    xMm: number;
    yMm: number;
    sizePt: number;
    colorHex: string;
    align: 'left' | 'center' | 'right';
    bold: boolean;
    maxWidthMm?: number;
  }

  for (let p = 1; p <= totalPages; p++) {
    const page = pdfDoc.addPage([dims.widthPt, dims.heightPt]);
    const mmToPt = (mm: number) => mm * PT_PER_MM;
    const toPdfY = (topDownMm: number) => dims.heightPt - topDownMm * PT_PER_MM;
    const deferredUnicode: DeferredUnicodeText[] = [];

    const drawer: VectorPageDrawer = {
      line(x1, y1, x2, y2, colorHex, widthMm, dashMm, opacity = 1) {
        const c = parseHexToRgb01(colorHex);
        page.drawLine({
          start: { x: mmToPt(x1), y: toPdfY(y1) },
          end: { x: mmToPt(x2), y: toPdfY(y2) },
          thickness: Math.max(0.3, mmToPt(widthMm)),
          color: rgb(c.r, c.g, c.b),
          opacity,
          dashArray: dashMm ? dashMm.map((d) => mmToPt(d)) : undefined,
        });
      },
      rect(x, y, rw, rh, colorHex, widthMm, opacity = 1) {
        const c = parseHexToRgb01(colorHex);
        page.drawRectangle({
          x: mmToPt(x),
          y: toPdfY(y + rh),
          width: mmToPt(rw),
          height: mmToPt(rh),
          borderColor: rgb(c.r, c.g, c.b),
          borderWidth: Math.max(0.35, mmToPt(widthMm)),
          borderOpacity: opacity,
        });
      },
      dot(cx, cy, radiusMm, colorHex, opacity = 1) {
        const c = parseHexToRgb01(colorHex);
        page.drawCircle({
          x: mmToPt(cx),
          y: toPdfY(cy),
          size: Math.max(0.5, mmToPt(radiusMm)),
          color: rgb(c.r, c.g, c.b),
          opacity,
        });
      },
      text(value, xMm, yMm, sizePt, colorHex, align, bold = false, maxWidthMm) {
        const trimmed = value.trim();
        if (!trimmed) return;

        if (!isWinAnsiSafe(trimmed)) {
          deferredUnicode.push({
            value: trimmed,
            xMm,
            yMm,
            sizePt,
            colorHex,
            align,
            bold,
            maxWidthMm,
          });
          return;
        }

        const font = bold ? boldFont : regularFont;
        const maxWidthPt = maxWidthMm ? mmToPt(maxWidthMm) : undefined;
        const fitted = truncatePdfFontText(font, trimmed, sizePt, maxWidthPt);
        if (!fitted) return;

        const c = parseHexToRgb01(colorHex);
        const textWidth = font.widthOfTextAtSize(fitted, sizePt);
        let drawX = mmToPt(xMm);
        if (align === 'right') drawX -= textWidth;
        else if (align === 'center') drawX -= textWidth / 2;

        page.drawText(fitted, {
          x: drawX,
          y: toPdfY(yMm),
          size: sizePt,
          font,
          color: rgb(c.r, c.g, c.b),
        });
      },
    };

    drawLinedPaperGeometry(drawer, config, p, totalPages);

    for (const item of deferredUnicode) {
      const maxWidthPt = item.maxWidthMm ? mmToPt(item.maxWidthMm) : undefined;
      const rendered = await renderUnicodeTextToPng(
        item.value,
        item.sizePt,
        item.colorHex,
        item.bold,
        maxWidthPt
      );
      if (rendered) {
        const pngImage = await pdfDoc.embedPng(rendered.pngBytes);
        const padPt = item.sizePt * 0.25;
        let drawX = mmToPt(item.xMm) - padPt;
        if (item.align === 'right') drawX = mmToPt(item.xMm) - rendered.widthPt + padPt;
        else if (item.align === 'center') drawX = mmToPt(item.xMm) - rendered.widthPt / 2;
        const drawY = toPdfY(item.yMm) - rendered.baselineFromBottomPt;

        page.drawImage(pngImage, {
          x: drawX,
          y: drawY,
          width: rendered.widthPt,
          height: rendered.heightPt,
        });
      } else {
        // Non-browser fallback (Node/SSR tests): safe transliteration + maxWidth truncation
        const font = item.bold ? boldFont : regularFont;
        const fallback = truncatePdfFontText(
          font,
          sanitizePdfTextFallback(item.value),
          item.sizePt,
          maxWidthPt
        );
        if (!fallback) continue;
        const c = parseHexToRgb01(item.colorHex);
        const textWidth = font.widthOfTextAtSize(fallback, item.sizePt);
        let drawX = mmToPt(item.xMm);
        if (item.align === 'right') drawX -= textWidth;
        else if (item.align === 'center') drawX -= textWidth / 2;
        page.drawText(fallback, {
          x: drawX,
          y: toPdfY(item.yMm),
          size: item.sizePt,
          font,
          color: rgb(c.r, c.g, c.b),
        });
      }
    }
  }

  return pdfDoc.save();
}

/**
 * Generates a crisp 300 DPI PNG blob for "Download Page Image (PNG)".
 */
export async function generateLinedPaperPngBlob(
  config: LinedPaperConfig
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore
    }
  }
  const dims = getPhysicalPaperDimensions(config.paperSize, config.orientation);
  const offscreen = document.createElement('canvas');
  const longSide300 = Math.max(dims.widthPx300, dims.heightPx300);
  try {
    renderLinedPaperToCanvas(offscreen, config, longSide300, 1, config.pageCount);
    return await canvasToPngBlob(offscreen);
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }
}

/**
 * Prints the exact configured page count cleanly via hidden iframe with matching @page dimensions.
 */
export async function printLinedPaper(config: LinedPaperConfig): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore
    }
  }

  const dims = getPhysicalPaperDimensions(config.paperSize, config.orientation);
  const offscreen = document.createElement('canvas');
  const printLongSide = Math.min(2400, Math.max(dims.widthPx300, dims.heightPx300));
  const totalPages = Math.max(1, Math.min(10, config.pageCount));
  const dataUrls: string[] = [];

  // If page numbers are off, all pages are visually identical so render once and reuse!
  if (!config.includePageNumbers) {
    renderLinedPaperToCanvas(offscreen, config, printLongSide, 1, totalPages);
    const singleUrl = offscreen.toDataURL('image/png');
    for (let i = 0; i < totalPages; i++) dataUrls.push(singleUrl);
  } else {
    for (let p = 1; p <= totalPages; p++) {
      renderLinedPaperToCanvas(offscreen, config, printLongSide, p, totalPages);
      dataUrls.push(offscreen.toDataURL('image/png'));
    }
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

  const templateMeta = getTemplateMeta(config.template);
  doc.title = `${templateMeta.label} - clorzilla.com`;

  const sizeKeyword =
    config.paperSize === 'a4'
      ? 'A4'
      : config.paperSize === 'legal'
      ? 'legal'
      : 'letter';
  const style = doc.createElement('style');
  style.textContent = `
    @page { size: ${sizeKeyword} ${config.orientation}; margin: 0; }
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
    img.alt = `Printable lined paper page ${i + 1}`;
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
