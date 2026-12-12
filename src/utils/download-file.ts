/**
 * Reliable cross-browser file download and canvas-to-PNG helpers.
 * Handles Safari / iOS / mobile blob revocation timing and large-canvas toBlob fallbacks.
 */

const MAX_SAFE_CANVAS_PIXELS = 12_000_000; // Well below iOS Safari's ~16.7MP silent-failure limit

export function clampCanvasDimensions(
  width: number,
  height: number
): { width: number; height: number } {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const pixels = safeW * safeH;
  if (pixels <= MAX_SAFE_CANVAS_PIXELS) {
    return { width: safeW, height: safeH };
  }
  const scale = Math.sqrt(MAX_SAFE_CANVAS_PIXELS / pixels);
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

function dataUrlToBlob(dataUrl: string, fallbackMime = 'image/png'): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
  const binary = atob(parts[1] || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => {
    try {
      canvas.toBlob((result) => resolve(result), 'image/png');
    } catch {
      resolve(null);
    }
  });
  if (blob && blob.size > 0) {
    return blob;
  }
  // Fallback when toBlob returns null (e.g. certain headless/WebView/Safari contexts)
  const dataUrl = canvas.toDataURL('image/png');
  return dataUrlToBlob(dataUrl, 'image/png');
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  // Keep the link in DOM briefly and delay object URL revocation so Safari/iOS/Chrome finish initiating download
  window.setTimeout(() => {
    anchor.remove();
  }, 250);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15_000);
}
