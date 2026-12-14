import { PDFDocument } from 'pdf-lib';
import {
  ColoringSheet,
  PaperSize,
  PersonalizeLetterStyle,
  SheetPersonalization,
} from '../types';
import { getLineArtDataUri } from '../data/line-art';
import { renderPdfPageToCanvas } from './pdf-canvas';
import { BRAND_DOMAIN } from './print-brand';

export type ArtworkSource = {
  element: HTMLCanvasElement | HTMLImageElement;
  width: number;
  height: number;
};

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PersonalizedLayoutMetrics {
  pageWidth: number;
  pageHeight: number;
  marginX: number;
  marginY: number;
  innerBox: RectBox;
  topBox: RectBox | null;
  bottomBox: RectBox | null;
  artworkZone: RectBox;
  artworkDrawBox: RectBox;
  footerY: number;
}

export const PAPER_SPECS: Record<
  PaperSize,
  {
    dpi300Width: number;
    dpi300Height: number;
    previewWidth: number;
    previewHeight: number;
    pdfPtsWidth: number;
    pdfPtsHeight: number;
    aspectRatio: string;
    shortLabel: string;
    fullLabel: string;
  }
> = {
  letter: {
    dpi300Width: 2550,
    dpi300Height: 3300,
    previewWidth: 1020,
    previewHeight: 1320,
    pdfPtsWidth: 612,
    pdfPtsHeight: 792,
    aspectRatio: '8.5 / 11',
    shortLabel: 'US Letter',
    fullLabel: 'US Letter (8.5 × 11 in)',
  },
  a4: {
    dpi300Width: 2480,
    dpi300Height: 3508,
    previewWidth: 992,
    previewHeight: 1403,
    pdfPtsWidth: 595.28,
    pdfPtsHeight: 841.89,
    aspectRatio: '210 / 297',
    shortLabel: 'A4',
    fullLabel: 'A4 (210 × 297 mm)',
  },
};

export function hasActivePersonalization(
  p?: SheetPersonalization | null
): p is SheetPersonalization {
  if (!p || typeof p !== 'object') return false;
  const top = typeof p.topTitle === 'string' ? p.topTitle.trim() : '';
  const bottom = typeof p.bottomLine === 'string' ? p.bottomLine.trim() : '';
  return top.length > 0 || bottom.length > 0;
}

/**
 * Shared, mathematically strict non-overlapping bounding-box calculation used by
 * the HTML live preview, direct print, single-page 300 DPI PDF, and bundled Print Set PDF.
 *
 * Guarantees:
 * - 5% outer margins on all 4 sides
 * - Top text zone (~12.5% + 2% gap) reserved ONLY when topTitle is non-empty
 * - Bottom text zone (~8% + 2% gap) reserved ONLY when bottomLine is non-empty
 * - Middle artwork zone shrinks proportionally (`Math.min(remW / imgW, remH / imgH)`)
 *   with zero distortion and zero overlap against either text zone.
 */
export function computePersonalizedLayout(
  pageWidth: number,
  pageHeight: number,
  imgWidth: number,
  imgHeight: number,
  topTitle: string,
  bottomLine: string
): PersonalizedLayoutMetrics {
  const safeImgW = Math.max(1, imgWidth);
  const safeImgH = Math.max(1, imgHeight);

  const marginX = pageWidth * 0.05;
  const marginY = pageHeight * 0.05;
  const innerX = marginX;
  const innerY = marginY;
  const innerW = pageWidth - marginX * 2;
  const innerH = pageHeight - marginY * 2;

  const hasTop = topTitle.trim().length > 0;
  const hasBottom = bottomLine.trim().length > 0;

  const topBoxH = hasTop ? innerH * 0.125 : 0;
  const topGap = hasTop ? innerH * 0.02 : 0;
  const topZoneTotal = topBoxH + topGap;

  const bottomBoxH = hasBottom ? innerH * 0.08 : 0;
  const bottomGap = hasBottom ? innerH * 0.02 : 0;
  const bottomZoneTotal = bottomBoxH + bottomGap;

  const topBox: RectBox | null = hasTop
    ? { x: innerX, y: innerY, width: innerW, height: topBoxH }
    : null;

  const bottomBox: RectBox | null = hasBottom
    ? {
        x: innerX,
        y: innerY + innerH - bottomBoxH,
        width: innerW,
        height: bottomBoxH,
      }
    : null;

  const remainingW = innerW;
  const remainingH = Math.max(1, innerH - topZoneTotal - bottomZoneTotal);
  const artworkZone: RectBox = {
    x: innerX,
    y: innerY + topZoneTotal,
    width: remainingW,
    height: remainingH,
  };

  // Strict proportional scaling (object-contain) centered inside remaining middle zone
  const scale = Math.min(remainingW / safeImgW, remainingH / safeImgH);
  const drawW = safeImgW * scale;
  const drawH = safeImgH * scale;
  const artworkDrawBox: RectBox = {
    x: artworkZone.x + (remainingW - drawW) / 2,
    y: artworkZone.y + (remainingH - drawH) / 2,
    width: drawW,
    height: drawH,
  };

  return {
    pageWidth,
    pageHeight,
    marginX,
    marginY,
    innerBox: { x: innerX, y: innerY, width: innerW, height: innerH },
    topBox,
    bottomBox,
    artworkZone,
    artworkDrawBox,
    footerY: pageHeight - marginY * 0.42,
  };
}

function buildFontString(style: PersonalizeLetterStyle, fontSize: number): string {
  const px = Math.max(8, Math.round(fontSize));
  switch (style) {
    case 'bubble':
      return `700 ${px}px "Fredoka", "Playpen Sans", "Plus Jakarta Sans", sans-serif`;
    case 'tracing':
      return `700 ${px}px "Andika", "Playpen Sans", "Plus Jakarta Sans", sans-serif`;
    case 'fancy':
      return `700 ${px}px "Dancing Script", Georgia, cursive`;
    case 'solid':
    default:
      return `800 ${px}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
  }
}

function getLetterTracking(style: PersonalizeLetterStyle, fontSize: number): number {
  if (style === 'bubble') return fontSize * 0.045;
  if (style === 'tracing') return fontSize * 0.035;
  return 0;
}

function measureTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  tracking: number
): number {
  if (!text) return 0;
  if (tracking <= 0) return ctx.measureText(text).width;
  const chars = Array.from(text);
  let total = 0;
  for (let i = 0; i < chars.length; i++) {
    total += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) total += tracking;
  }
  return total;
}

function splitBalancedTwoLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  tracking: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text.trim()];

  let bestSplit = 1;
  let bestMaxWidth = Infinity;
  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(' ');
    const line2 = words.slice(i).join(' ');
    const maxW = Math.max(
      measureTrackedText(ctx, line1, tracking),
      measureTrackedText(ctx, line2, tracking)
    );
    if (maxW < bestMaxWidth) {
      bestMaxWidth = maxW;
      bestSplit = i;
    }
  }
  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

function fitTextIntoBox(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  box: RectBox,
  style: PersonalizeLetterStyle,
  allowTwoLines: boolean
): { lines: string[]; fontSize: number; lineHeight: number; tracking: number } {
  const text = rawText.trim().replace(/\s+/g, ' ');
  const styleBoost = style === 'fancy' ? 1.14 : style === 'bubble' ? 1.02 : 0.96;
  const maxWidth = box.width * 0.96;
  const maxHeight = box.height * 0.92;

  const singleBaseSize = Math.min(box.height * 0.68 * styleBoost, box.width * 0.12);
  let fontSize = singleBaseSize;
  let tracking = getLetterTracking(style, fontSize);
  ctx.font = buildFontString(style, fontSize);
  const singleWidth = measureTrackedText(ctx, text, tracking);

  // Case 1: Fits comfortably on a single line at base size
  if (singleWidth <= maxWidth) {
    return {
      lines: [text],
      fontSize,
      lineHeight: fontSize * 1.15,
      tracking,
    };
  }

  // Case 2: Shrink slightly (down to 72% of base size) on a single line if that's enough
  const shrunkSingleSize = fontSize * (maxWidth / singleWidth);
  const minPreferredSingle = singleBaseSize * 0.72;
  if (!allowTwoLines || shrunkSingleSize >= minPreferredSingle || !text.includes(' ')) {
    const finalSize = Math.max(12, Math.min(shrunkSingleSize, maxHeight * 0.86));
    const finalTracking = getLetterTracking(style, finalSize);
    ctx.font = buildFontString(style, finalSize);
    const checkW = measureTrackedText(ctx, text, finalTracking);
    const correctedSize = checkW > maxWidth ? finalSize * (maxWidth / checkW) : finalSize;
    return {
      lines: [text],
      fontSize: Math.max(10, correctedSize),
      lineHeight: Math.max(10, correctedSize) * 1.15,
      tracking: getLetterTracking(style, Math.max(10, correctedSize)),
    };
  }

  // Case 3: Balanced 2-line wrap with proportional fit inside both maxWidth & maxHeight
  const twoLineBase = Math.min(box.height * 0.41 * styleBoost, singleBaseSize * 0.82);
  ctx.font = buildFontString(style, twoLineBase);
  const twoLineTrack = getLetterTracking(style, twoLineBase);
  const lines = splitBalancedTwoLines(ctx, text, twoLineTrack);
  const widest = Math.max(
    ...lines.map((line) => measureTrackedText(ctx, line, twoLineTrack))
  );

  let twoSize = widest > maxWidth ? twoLineBase * (maxWidth / widest) : twoLineBase;
  const lineSpacingFactor = style === 'fancy' ? 1.14 : 1.18;
  if (twoSize * lineSpacingFactor * lines.length > maxHeight) {
    twoSize = maxHeight / (lineSpacingFactor * lines.length);
  }
  twoSize = Math.max(10, twoSize);
  const finalTracking = getLetterTracking(style, twoSize);
  ctx.font = buildFontString(style, twoSize);
  const finalWidest = Math.max(
    ...lines.map((line) => measureTrackedText(ctx, line, finalTracking))
  );
  if (finalWidest > maxWidth) {
    twoSize = Math.max(10, twoSize * (maxWidth / finalWidest));
  }

  return {
    lines,
    fontSize: twoSize,
    lineHeight: twoSize * lineSpacingFactor,
    tracking: getLetterTracking(style, twoSize),
  };
}

function renderSingleLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  centerX: number,
  centerY: number,
  fontSize: number,
  tracking: number,
  style: PersonalizeLetterStyle
): void {
  ctx.font = buildFontString(style, fontSize);
  ctx.textBaseline = 'middle';

  const drawPass = (mode: 'stroke' | 'fill') => {
    if (tracking <= 0 || style === 'fancy') {
      ctx.textAlign = 'center';
      if (mode === 'stroke') {
        ctx.strokeText(line, centerX, centerY);
      } else {
        ctx.fillText(line, centerX, centerY);
      }
      return;
    }

    const totalWidth = measureTrackedText(ctx, line, tracking);
    let cursorX = centerX - totalWidth / 2;
    ctx.textAlign = 'left';
    for (const ch of Array.from(line)) {
      const w = ctx.measureText(ch).width;
      if (mode === 'stroke') {
        ctx.strokeText(ch, cursorX, centerY);
      } else {
        ctx.fillText(ch, cursorX, centerY);
      }
      cursorX += w + tracking;
    }
  };

  if (style === 'bubble') {
    // True hollow coloring-book bubble letters: thick black outer outline + pure white interior
    ctx.setLineDash([]);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = Math.max(2.2, fontSize * 0.16);
    drawPass('stroke');
    ctx.fillStyle = '#FFFFFF';
    drawPass('fill');
    return;
  }

  if (style === 'tracing') {
    // Clean dashed outline letters for handwriting practice
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.5, fontSize * 0.044);
    const dashLen = Math.max(3, fontSize * 0.105);
    const gapLen = Math.max(2.4, fontSize * 0.078);
    ctx.setLineDash([dashLen, gapLen]);
    drawPass('stroke');
    ctx.setLineDash([]);
    return;
  }

  // Solid & Fancy script
  ctx.setLineDash([]);
  ctx.fillStyle = '#0F1E36';
  drawPass('fill');
}

function drawStyledTextInBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: RectBox,
  style: PersonalizeLetterStyle,
  allowTwoLines: boolean
): void {
  const trimmed = text.trim();
  if (!trimmed) return;

  const { lines, fontSize, lineHeight, tracking } = fitTextIntoBox(
    ctx,
    trimmed,
    box,
    style,
    allowTwoLines
  );

  ctx.save();
  // Hard clipping safety net so text can never intrude into the artwork zone
  ctx.beginPath();
  ctx.rect(box.x - 4, box.y - 4, box.width + 8, box.height + 8);
  ctx.clip();

  const totalTextHeight = lines.length * lineHeight;
  const startY = box.y + (box.height - totalTextHeight) / 2 + lineHeight / 2;
  const centerX = box.x + box.width / 2;

  lines.forEach((line, idx) => {
    renderSingleLine(
      ctx,
      line,
      centerX,
      startY + idx * lineHeight,
      fontSize,
      tracking,
      style
    );
  });

  ctx.restore();
}

export async function ensurePersonalizeFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load('700 48px "Fredoka"'),
      document.fonts.load('700 48px "Andika"'),
      document.fonts.load('800 48px "Plus Jakarta Sans"'),
      document.fonts.load('700 48px "Dancing Script"'),
      document.fonts.ready,
    ]);
  } catch {
    // Continue with loaded fallback fonts
  }
}

function loadImageElement(src: string, useCors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        reject(new Error('Image loaded with zero dimensions'));
      }
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function isUsableDirectUrl(url?: string): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/cdn/thumbs/') || trimmed.startsWith('/cdn/lineart/')) return false;
  if (trimmed.toLowerCase().split('?')[0].endsWith('.pdf')) return false;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('..')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return true;
  return false;
}

/**
 * Loads crisp, CORS-safe coloring sheet artwork suitable for both instant preview
 * and 300 DPI canvas-to-PDF compositing.
 */
export async function loadSheetArtworkSource(
  sheet: ColoringSheet,
  targetPdfWidth = 2200
): Promise<ArtworkSource> {
  // 1. Prefer high-resolution PDF rendering when sourcePdfUrl is present (guarantees CORS-safe crisp artwork)
  if (sheet.sourcePdfUrl) {
    try {
      const pdfCanvas = document.createElement('canvas');
      const { width, height } = await renderPdfPageToCanvas(
        sheet.sourcePdfUrl,
        pdfCanvas,
        1,
        targetPdfWidth
      );
      return { element: pdfCanvas, width, height };
    } catch {
      // Fall through to image/SVG loaders
    }
  }

  // 2. Try dedicated high-resolution line art / thumbnail image with anonymous CORS
  const candidates = [sheet.lineArtUrl, sheet.thumbnailUrl].filter(isUsableDirectUrl);
  for (const url of candidates) {
    try {
      const img = await loadImageElement(url, !url.startsWith('data:'));
      // Verify canvas readback isn't tainted before accepting
      const testCanvas = document.createElement('canvas');
      testCanvas.width = 2;
      testCanvas.height = 2;
      const testCtx = testCanvas.getContext('2d');
      if (testCtx) {
        testCtx.drawImage(img, 0, 0, 2, 2);
        testCanvas.toDataURL('image/png');
      }
      return {
        element: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
    } catch {
      // Try next candidate
    }
  }

  // 3. Guaranteed built-in crisp SVG line-art fallback (vector scales cleanly to 300 DPI)
  const fallbackUri = getLineArtDataUri(sheet.id);
  const svgImg = await loadImageElement(fallbackUri, false);
  return {
    element: svgImg,
    width: svgImg.naturalWidth || 800,
    height: svgImg.naturalHeight || 1000,
  };
}

/**
 * Draws the full personalized coloring sheet onto any target canvas using our
 * unified non-overlapping safe-zone layout math.
 */
export function drawPersonalizedSheetToCanvas(
  canvas: HTMLCanvasElement,
  artwork: ArtworkSource,
  paperSize: PaperSize,
  personalization: SheetPersonalization,
  resolution: 'preview' | 'print300' = 'preview'
): PersonalizedLayoutMetrics {
  const spec = PAPER_SPECS[paperSize];
  const pageW = resolution === 'print300' ? spec.dpi300Width : spec.previewWidth;
  const pageH = resolution === 'print300' ? spec.dpi300Height : spec.previewHeight;

  if (canvas.width !== pageW || canvas.height !== pageH) {
    canvas.width = pageW;
    canvas.height = pageH;
  }

  const ctx = canvas.getContext('2d');
  const layout = computePersonalizedLayout(
    pageW,
    pageH,
    artwork.width,
    artwork.height,
    personalization.topTitle,
    personalization.bottomLine
  );

  if (!ctx) return layout;

  // 1. Pure crisp white paper sheet background
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, pageW, pageH);

  // 2. Middle Artwork Zone (strictly bounded, zero overlap, zero distortion)
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    artwork.element,
    layout.artworkDrawBox.x,
    layout.artworkDrawBox.y,
    layout.artworkDrawBox.width,
    layout.artworkDrawBox.height
  );

  // 3. Top Title Zone (only drawn when non-empty)
  if (layout.topBox && personalization.topTitle.trim()) {
    drawStyledTextInBox(
      ctx,
      personalization.topTitle,
      layout.topBox,
      personalization.letterStyle,
      true
    );
  }

  // 4. Bottom Line Zone (only drawn when non-empty)
  if (layout.bottomBox && personalization.bottomLine.trim()) {
    drawStyledTextInBox(
      ctx,
      personalization.bottomLine,
      layout.bottomBox,
      personalization.letterStyle,
      false
    );
  }

  // 5. Subtle Clorzilla margin credit safely inside the bottom 5% outer margin
  const footerFontSize = Math.max(10, Math.round(pageH * 0.011));
  ctx.font = `500 ${footerFontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillStyle = '#94A3B8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(BRAND_DOMAIN, pageW / 2, layout.footerY);

  ctx.restore();
  return layout;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Renders a sheet at true 300 DPI (2550×3300 for US Letter, 2480×3508 for A4)
 * with any custom Top Title, Bottom Line, and Letter Style composited cleanly.
 */
export async function renderPersonalizedSheet300DpiDataUrl(
  sheet: ColoringSheet,
  paperSize: PaperSize,
  personalization: SheetPersonalization,
  artworkOverride?: ArtworkSource | null,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.94
): Promise<string> {
  await ensurePersonalizeFontsLoaded();
  const artwork = artworkOverride || (await loadSheetArtworkSource(sheet, 2200));
  const canvas = document.createElement('canvas');
  drawPersonalizedSheetToCanvas(canvas, artwork, paperSize, personalization, 'print300');
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Exports a single personalized coloring sheet as a true 300 DPI US Letter or A4 PDF.
 */
export async function exportPersonalizedSinglePdfBytes(
  sheet: ColoringSheet,
  paperSize: PaperSize,
  personalization: SheetPersonalization,
  artworkOverride?: ArtworkSource | null
): Promise<Uint8Array> {
  const jpgDataUrl = await renderPersonalizedSheet300DpiDataUrl(
    sheet,
    paperSize,
    personalization,
    artworkOverride,
    'image/jpeg',
    0.94
  );
  const jpgBytes = dataUrlToUint8Array(jpgDataUrl);

  const pdfDoc = await PDFDocument.create();
  const spec = PAPER_SPECS[paperSize];
  const page = pdfDoc.addPage([spec.pdfPtsWidth, spec.pdfPtsHeight]);
  const embedded = await pdfDoc.embedJpg(jpgBytes);
  page.drawImage(embedded, {
    x: 0,
    y: 0,
    width: spec.pdfPtsWidth,
    height: spec.pdfPtsHeight,
  });

  return pdfDoc.save();
}

export async function downloadPersonalizedSheetPdf(
  sheet: ColoringSheet,
  paperSize: PaperSize,
  personalization: SheetPersonalization,
  artworkOverride?: ArtworkSource | null
): Promise<void> {
  const pdfBytes = await exportPersonalizedSinglePdfBytes(
    sheet,
    paperSize,
    personalization,
    artworkOverride
  );
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const suffix = hasActivePersonalization(personalization) ? '-personalized' : '';
  const safeId = sheet.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80) || 'sheet';
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `clorzilla-${safeId}${suffix}-${paperSize}.pdf`;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
}

/**
 * Prints a personalized 300 DPI sheet directly via a clean hidden iframe
 * without using window.open or disturbing the host modal.
 */
export async function printPersonalizedSheet(
  sheet: ColoringSheet,
  paperSize: PaperSize,
  personalization: SheetPersonalization,
  artworkOverride?: ArtworkSource | null
): Promise<void> {
  const imgDataUrl = await renderPersonalizedSheet300DpiDataUrl(
    sheet,
    paperSize,
    personalization,
    artworkOverride,
    'image/png'
  );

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

  doc.title = personalization.topTitle.trim() || `Clorzilla Coloring Sheet`;
  const style = doc.createElement('style');
  style.textContent = `@page { size: ${
    paperSize === 'a4' ? 'A4' : 'letter'
  }; margin: 0; } html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #ffffff; } img { display: block; width: 100%; height: 100%; object-fit: contain; }`;
  doc.head.appendChild(style);

  const img = doc.createElement('img');
  img.alt = personalization.topTitle.trim() || 'Personalized Coloring Page';
  const loaded = new Promise<void>((resolve) => {
    img.addEventListener('load', () => resolve(), { once: true });
    img.addEventListener('error', () => resolve(), { once: true });
  });
  img.src = imgDataUrl;
  doc.body.appendChild(img);

  await loaded;
  try {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  } finally {
    window.setTimeout(() => iframe.remove(), 800);
  }
}

/**
 * Renders any array of Print Set sheets (mixing standard and personalized sheets)
 * into a single 300 DPI multi-page US Letter or A4 PDF with exact layout parity.
 */
export async function exportCombinedPrintSetPdfBytes(
  sheets: ColoringSheet[],
  paperSize: PaperSize,
  personalizations: Record<string, SheetPersonalization>
): Promise<Uint8Array> {
  await ensurePersonalizeFontsLoaded();
  const pdfDoc = await PDFDocument.create();
  const spec = PAPER_SPECS[paperSize];

  for (const sheet of sheets) {
    const custom = personalizations[sheet.id] || {
      topTitle: '',
      bottomLine: '',
      letterStyle: 'bubble' as PersonalizeLetterStyle,
    };
    const artwork = await loadSheetArtworkSource(sheet, 2200);
    const canvas = document.createElement('canvas');
    drawPersonalizedSheetToCanvas(canvas, artwork, paperSize, custom, 'print300');
    const jpgBytes = dataUrlToUint8Array(canvas.toDataURL('image/jpeg', 0.93));
    const embedded = await pdfDoc.embedJpg(jpgBytes);
    const page = pdfDoc.addPage([spec.pdfPtsWidth, spec.pdfPtsHeight]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width: spec.pdfPtsWidth,
      height: spec.pdfPtsHeight,
    });
  }

  return pdfDoc.save();
}
