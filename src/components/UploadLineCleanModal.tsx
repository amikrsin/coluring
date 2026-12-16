import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Paintbrush, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react';

interface UploadLineCleanModalProps {
  open: boolean;
  fileName: string;
  imageDataUrl: string;
  onCancel: () => void;
  onConfirm: (finalDataUrl: string, cleaned: boolean) => void;
}

const DEFAULT_THRESHOLD = 178;
const PREVIEW_MAX_DIM = 900;
const EXPORT_MAX_DIM = 1600;

/**
 * Clean off-white / gray paper shadows to pure #FFFFFF and darken pencil/ink outlines to #000000
 * with a narrow anti-aliased edge band so Paint Bucket flood-fill seals cleanly without leaking.
 */
function applyAutoLineClean(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  threshold: number
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const softHalf = 14;
  const low = Math.max(0, threshold - softHalf);
  const high = Math.min(255, threshold + softHalf);
  const span = Math.max(1, high - low);

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 16) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
      continue;
    }

    // Blend semi-transparent pixels over pure white first
    const alphaRatio = a / 255;
    const r = data[i] * alphaRatio + 255 * (1 - alphaRatio);
    const g = data[i + 1] * alphaRatio + 255 * (1 - alphaRatio);
    const b = data[i + 2] * alphaRatio + 255 * (1 - alphaRatio);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    let out: number;
    if (lum >= high) {
      out = 255;
    } else if (lum <= low) {
      out = 0;
    } else {
      const t = (lum - low) / span;
      // Smooth S-curve contrast inside the transition band
      const smooth = t * t * (3 - 2 * t);
      out = Math.round(smooth * 255);
    }

    data[i] = out;
    data[i + 1] = out;
    data[i + 2] = out;
    data[i + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Heuristically detect if an uploaded image looks like a camera photo / shaded paper scan
 * (has significant off-white/gray background pixels rather than pure #FFFFFF digital line art).
 */
function looksLikeCameraPhoto(
  img: HTMLImageElement,
  fileName: string
): boolean {
  const sampleCanvas = document.createElement('canvas');
  const sw = Math.min(180, img.naturalWidth || 180);
  const sh = Math.min(180, img.naturalHeight || 180);
  sampleCanvas.width = sw;
  sampleCanvas.height = sh;
  const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return /\.jpe?g$/i.test(fileName);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sw, sh);
  ctx.drawImage(img, 0, 0, sw, sh);
  const { data } = ctx.getImageData(0, 0, sw, sh);

  let shadedPaperPixels = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 16) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum >= 120 && lum <= 242) {
      shadedPaperPixels++;
    }
    total++;
  }

  const shadedRatio = total > 0 ? shadedPaperPixels / total : 0;
  return shadedRatio > 0.22 || /\.jpe?g$/i.test(fileName);
}

export const UploadLineCleanModal: React.FC<UploadLineCleanModalProps> = ({
  open,
  fileName,
  imageDataUrl,
  onCancel,
  onConfirm,
}) => {
  const [autoClean, setAutoClean] = useState(true);
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);
  const [loadingImage, setLoadingImage] = useState(true);
  const [imageError, setImageError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open || !imageDataUrl) return;
    let cancelled = false;
    sourceImgRef.current = null;
    setLoadingImage(true);
    setImageError(null);
    setThreshold(DEFAULT_THRESHOLD);

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      if (!img.naturalWidth || !img.naturalHeight) {
        setImageError('This image file has invalid dimensions.');
        setLoadingImage(false);
        return;
      }
      sourceImgRef.current = img;
      setAutoClean(looksLikeCameraPhoto(img, fileName));
      setLoadingImage(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      sourceImgRef.current = null;
      setImageError('Could not read this image file. Please upload a valid PNG, JPG, or WebP.');
      setLoadingImage(false);
    };
    img.src = imageDataUrl;

    return () => {
      cancelled = true;
    };
  }, [open, imageDataUrl, fileName]);

  // Real-time preview render whenever autoClean or threshold changes
  useEffect(() => {
    if (!open || loadingImage) return;
    const img = sourceImgRef.current;
    const canvas = previewCanvasRef.current;
    if (!img || !canvas || !img.naturalWidth || !img.naturalHeight) return;

    const scale = Math.min(1, PREVIEW_MAX_DIM / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    if (autoClean) {
      applyAutoLineClean(ctx, w, h, threshold);
    }
  }, [open, loadingImage, autoClean, threshold]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const handleConfirm = () => {
    if (imageError || loadingImage) return;
    if (!autoClean) {
      onConfirm(imageDataUrl, false);
      return;
    }

    const img = sourceImgRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      setImageError('Could not read this image file. Please try another image.');
      return;
    }

    setApplying(true);
    window.requestAnimationFrame(() => {
      try {
        const scale = Math.min(1, EXPORT_MAX_DIM / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const outCanvas = document.createElement('canvas');
        outCanvas.width = w;
        outCanvas.height = h;
        const ctx = outCanvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          onConfirm(imageDataUrl, false);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        applyAutoLineClean(ctx, w, h, threshold);
        const cleanedDataUrl = outCanvas.toDataURL('image/png');
        onConfirm(cleanedDataUrl, true);
      } catch {
        onConfirm(imageDataUrl, false);
      } finally {
        setApplying(false);
      }
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-line-clean-title"
      className="fixed inset-0 z-50 bg-[#0B1320]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="upload-line-clean-title"
              className="text-sm sm:text-base font-extrabold text-[#0F1E36] dark:text-white truncate"
            >
              Prepare Uploaded Image to Color
            </h2>
            <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-slate-400 truncate">
              {fileName}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel upload"
            className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-[#E2E8F0] dark:hover:bg-slate-700 text-[#475569] dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Canvas Preview */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="relative w-full max-h-[42dvh] sm:max-h-[46vh] aspect-[4/3] bg-[#F8FAFC] dark:bg-slate-950 rounded-xl border border-dashed border-[#CBD5E1] dark:border-slate-700 p-2 flex items-center justify-center overflow-hidden">
            {loadingImage ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
                <Loader2 className="w-4 h-4 animate-spin text-[#2A9D8F]" />
                <span>Loading preview...</span>
              </div>
            ) : imageError ? (
              <div className="px-4 text-center text-xs sm:text-sm font-bold text-[#E63946]">
                {imageError}
              </div>
            ) : (
              <canvas
                ref={previewCanvasRef}
                className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg bg-white shadow-xs"
              />
            )}
          </div>

          {/* Auto-Clean Lines (For Photos) Control Box */}
          <div className="rounded-xl bg-[#FAF8F5] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 p-3.5 sm:p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <label
                  htmlFor="auto-clean-lines-toggle"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0F1E36] dark:text-white cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                  <span>Auto-Clean Lines (For Photos)</span>
                </label>
                <p className="mt-0.5 text-[11px] sm:text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                  Turns gray paper shadows into pure white and sharpens pencil or ink outlines so
                  Paint Bucket fills cleanly without leaking.
                </p>
              </div>
              <button
                id="auto-clean-lines-toggle"
                type="button"
                role="switch"
                aria-checked={autoClean}
                onClick={() => setAutoClean((prev) => !prev)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A9D8F] ${
                  autoClean ? 'bg-[#2A9D8F]' : 'bg-[#CBD5E1] dark:bg-slate-600'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    autoClean ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {autoClean && (
              <div className="pt-2.5 border-t border-[#E2E8F0] dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#334155] dark:text-slate-200">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>Black / White Threshold</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#0F1E36] dark:text-slate-200 tabular-nums">
                      {threshold}
                    </span>
                    <button
                      type="button"
                      onClick={() => setThreshold(DEFAULT_THRESHOLD)}
                      title="Reset threshold"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B] hover:text-[#E63946] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min={90}
                  max={235}
                  step={1}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  aria-label="Black and white threshold"
                  className="w-full accent-[#2A9D8F] cursor-pointer"
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                    Cleaner White
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: 'Dark Ink', val: 145 },
                      { label: 'Balanced', val: 178 },
                      { label: 'Light Pencil', val: 210 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setThreshold(preset.val)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                          Math.abs(threshold - preset.val) <= 4
                            ? 'bg-[#2A9D8F] text-white border-[#2A9D8F]'
                            : 'bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 border-[#CBD5E1] dark:border-slate-700 hover:border-[#2A9D8F]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                    Darker Lines
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-end gap-2.5 bg-[#FAF8F5] dark:bg-slate-900">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-4 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#475569] dark:text-slate-200 text-xs sm:text-sm font-bold hover:border-[#0F1E36] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loadingImage || applying || Boolean(imageError)}
            onClick={handleConfirm}
            className="h-10 px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
          >
            {applying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing...</span>
              </>
            ) : (
              <>
                <Paintbrush className="w-4 h-4" />
                <span>Start Coloring</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
