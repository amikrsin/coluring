import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export const BRAND_DOMAIN = 'clorzilla.com';

/**
 * Stamps a clean, subtle `clorzilla.com  |  Free Printable` footer in the bottom
 * margin of every page in an existing PDF (e.g. uploaded/R2 PDFs) without obscuring artwork.
 */
export async function stampPdfBytesWithDomain(
  input: ArrayBuffer | Uint8Array
): Promise<Uint8Array> {
  const sourceBytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  try {
    const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const label = `${BRAND_DOMAIN}`;
    const fontSize = 7.5;
    const textWidth = font.widthOfTextAtSize(label, fontSize);

    for (const page of doc.getPages()) {
      const { width } = page.getSize();
      const boxW = textWidth + 16;
      const boxX = Math.max(12, (width - boxW) / 2);

      // Clean white margin backing so subtle margin credit never overlaps artwork
      page.drawRectangle({
        x: boxX,
        y: 7,
        width: boxW,
        height: 12,
        color: rgb(1, 1, 1),
        opacity: 0.88,
      });

      page.drawText(label, {
        x: (width - textWidth) / 2,
        y: 10,
        size: fontSize,
        font,
        color: rgb(0.58, 0.64, 0.72),
      });
    }

    return await doc.save();
  } catch {
    return sourceBytes;
  }
}

/**
 * Composites a coloring canvas onto a crisp white export canvas with a very subtle
 * margin credit line for JPG/PNG downloads and printouts.
 */
export function createBrandedCanvasImageDataUrl(
  sourceCanvas: HTMLCanvasElement,
  mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.94
): string {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const footerHeight = Math.max(24, Math.round(h * 0.024));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h + footerHeight;
  const ctx = out.getContext('2d');
  if (!ctx) {
    return sourceCanvas.toDataURL(mimeType, quality);
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(sourceCanvas, 0, 0, w, h);

  const fontSize = Math.max(11, Math.round(footerHeight * 0.44));
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(BRAND_DOMAIN, w / 2, h + footerHeight / 2);

  return out.toDataURL(mimeType, quality);
}

/**
 * Fetches a PDF URL, stamps `clorzilla.com` into the bottom margin of every page,
 * and triggers a clean browser file download (falling back to direct link if blocked).
 */
function isSafeDownloadUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function downloadBrandedPdf(url: string, fileName: string): Promise<void> {
  if (!isSafeDownloadUrl(url)) return;
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (res.ok) {
      const brandedBytes = await stampPdfBytesWithDomain(await res.arrayBuffer());
      const blob = new Blob([new Uint8Array(brandedBytes)], {
        type: 'application/pdf',
      });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 15_000);
      return;
    }
  } catch {
    // Fall back to direct anchor navigation if cross-origin fetch fails
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Exports a composited studio canvas (coloring + editable worksheet vector layer)
 * to a crisp A4 or US Letter PDF with subtle clorzilla.com footer branding.
 */
export async function downloadCanvasAsBrandedPdf(
  sourceCanvas: HTMLCanvasElement,
  paperSize: 'a4' | 'letter',
  fileName: string
): Promise<void> {
  const brandedDataUrl = createBrandedCanvasImageDataUrl(sourceCanvas, 'image/jpeg', 0.94);
  const res = await fetch(brandedDataUrl);
  const jpgBytes = new Uint8Array(await res.arrayBuffer());

  const pdfDoc = await PDFDocument.create();
  const pageWidth = paperSize === 'a4' ? 595.28 : 612;
  const pageHeight = paperSize === 'a4' ? 841.89 : 792;
  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  const image = await pdfDoc.embedJpg(jpgBytes);
  const margin = 24;
  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;
  const scale = Math.min(maxW / image.width, maxH / image.height);
  const drawW = image.width * scale;
  const drawH = image.height * scale;

  page.drawImage(image, {
    x: (pageWidth - drawW) / 2,
    y: (pageHeight - drawH) / 2,
    width: drawW,
    height: drawH,
  });

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
}

