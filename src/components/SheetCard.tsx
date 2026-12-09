import React, { useEffect, useRef, useState } from 'react';
import { Download, Paintbrush, Plus, Check } from 'lucide-react';
import { ColoringSheet, Locale, PaperSize } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import { renderPdfThumbnailDataUrl } from '../utils/pdf-canvas';

interface SheetCardProps {
  sheet: ColoringSheet;
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  rank?: number;
  priority?: boolean;
  inPrintSet: boolean;
  onOpenSheet: (sheet: ColoringSheet) => void;
  onTogglePrintSet: (sheet: ColoringSheet) => void;
  onColorOnline: (sheet: ColoringSheet) => void;
}

export const SheetCard: React.FC<SheetCardProps> = ({
  sheet,
  locale,
  t,
  rank,
  priority = false,
  inPrintSet,
  onOpenSheet,
  onTogglePrintSet,
  onColorOnline,
}) => {
  const title = getText(sheet.title, locale);
  const pageHref = `/${locale}/page/${sheet.id}`;
  const fallbackArtUri = getLineArtDataUri(sheet.id);
  const [pdfThumb, setPdfThumb] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const hasDedicatedImageThumb = Boolean(
    sheet.thumbnailUrl &&
      !sheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
      !sheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
  );
  const needsPdfThumb = Boolean(sheet.sourcePdfUrl && !hasDedicatedImageThumb);

  useEffect(() => {
    if (!needsPdfThumb || !sheet.sourcePdfUrl) {
      setPdfThumb(null);
      return;
    }
    let cancelled = false;
    renderPdfThumbnailDataUrl(sheet.sourcePdfUrl, 380)
      .then((url) => {
        if (!cancelled) setPdfThumb(url);
      })
      .catch(() => {
        // Fallback silently
      });
    return () => {
      cancelled = true;
    };
  }, [needsPdfThumb, sheet.sourcePdfUrl]);

  const previewSrc = needsPdfThumb ? pdfThumb || '' : sheet.thumbnailUrl;

  useEffect(() => {
    if (!previewSrc) {
      setImgLoaded(false);
      return;
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [previewSrc, sheet.id]);

  const difficultyLabel =
    sheet.difficulty === 'easy'
      ? t.card.easy
      : sheet.difficulty === 'detailed'
      ? t.card.detailed
      : t.card.medium;

  const handleSheetLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpenSheet(sheet);
  };

  return (
    <article className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-4 flex flex-col paper-card-shadow transition-transform duration-200 hover:-translate-y-0.5">
      {/* Top-Left Rank Stamp (if ranked) */}
      {typeof rank === 'number' && (
        <span
          className={`absolute top-3 left-3 z-10 h-6 px-2 rounded-md text-xs font-extrabold tabular-nums flex items-center justify-center shadow-sm ${
            rank <= 3
              ? 'bg-[#FFB703] text-[#0F1E36]'
              : 'bg-[#0F1E36] text-white dark:bg-slate-700'
          }`}
        >
          #{rank}
        </span>
      )}

      {/* Top-Right Circular Print Set Quick-Add Toggle (>= 44x44px touch target, never navigates away) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePrintSet(sheet);
        }}
        title={inPrintSet ? t.card.inPrintSet : t.card.addToPrintSet}
        aria-label={inPrintSet ? t.card.inPrintSet : t.card.addToPrintSet}
        aria-pressed={inPrintSet}
        className="absolute top-1.5 right-1.5 z-10 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
      >
        <span
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow-sm ${
            inPrintSet
              ? 'bg-[#2A9D8F] text-white hover:bg-[#21867A]'
              : 'bg-[#E63946] text-white hover:bg-[#D62839]'
          }`}
        >
          {inPrintSet ? (
            <Check className="w-4 h-4" strokeWidth={2.75} />
          ) : (
            <Plus className="w-4 h-4" strokeWidth={2.75} />
          )}
        </span>
      </button>

      {/* Printable Dashed Cut-Out Artwork Frame -> Navigates to /:locale/page/:slug */}
      <a
        href={pageHref}
        onClick={handleSheetLinkClick}
        aria-label={`View and download ${title}`}
        className="relative w-full aspect-[4/5] rounded-xl bg-white border-[1.5px] border-dashed border-[#CBD5E1] dark:border-slate-600 p-1.5 flex items-center justify-center overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
      >
        {(!previewSrc || !imgLoaded) && (
          <div
            aria-hidden="true"
            className="absolute inset-1.5 rounded-lg skeleton-shimmer"
          />
        )}
        {previewSrc ? (
          <img
            ref={imgRef}
            src={previewSrc}
            alt={title}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              const img = e.currentTarget;
              if (!sheet.sourcePdfUrl && img.src !== fallbackArtUri) img.src = fallbackArtUri;
              setImgLoaded(true);
            }}
            className={`relative w-full h-full object-contain contrast-[1.15] transition-all duration-200 group-hover:scale-[1.03] ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <span className="sr-only">Loading preview...</span>
        )}
      </a>

      {/* Title & Authentic Print Metadata */}
      <div className="mt-3.5 flex-1 flex flex-col">
        <h3 className="text-[15px] font-bold text-[#1E293B] dark:text-slate-100 leading-snug line-clamp-1">
          <a
            href={pageHref}
            onClick={handleSheetLinkClick}
            className="hover:text-[#E63946] transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {title}
          </a>
        </h3>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400">
          <span>{difficultyLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{sheet.ageRange}</span>
        </div>
        <div className="mt-1 text-[11px] font-semibold text-[#2A9D8F] dark:text-[#6FD8C8] truncate">
          {t.card.freePdfSpec}
        </div>

        {/* Direct Working Buttons: Full-width stack so localized labels never truncate */}
        <div className="mt-3.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onColorOnline(sheet)}
            className="w-full h-10 px-3 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Paintbrush className="w-3.5 h-3.5 shrink-0" />
            <span>{t.card.colorOnline}</span>
          </button>

          <a
            href={pageHref}
            onClick={handleSheetLinkClick}
            className="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 hover:border-[#0F1E36] dark:hover:border-slate-500 text-[#0F1E36] dark:text-slate-100 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{t.card.downloadPdf}</span>
          </a>
        </div>
      </div>
    </article>
  );
};
