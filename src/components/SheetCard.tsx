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
    <article className="group relative bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-2 sm:p-3.5 md:p-4 flex flex-col paper-card-shadow transition-transform duration-200 hover:-translate-y-0.5">
      {/* Top-Left Compact Rank Stamp (if ranked) */}
      {typeof rank === 'number' && (
        <span
          className={`absolute top-1 left-1 sm:top-3 sm:left-3 z-10 h-[18px] sm:h-6 px-1 sm:px-2 rounded sm:rounded-md text-[10px] sm:text-xs font-extrabold leading-none tabular-nums flex items-center justify-center shadow-sm ${
            rank <= 3
              ? 'bg-[#FFB703] text-[#0F1E36]'
              : 'bg-[#0F1E36] text-white dark:bg-slate-700'
          }`}
        >
          #{rank}
        </span>
      )}

      {/* Top-Right Compact Circular Print Set Quick-Add Toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePrintSet(sheet);
        }}
        title={inPrintSet ? t.card.inPrintSet : t.card.addToPrintSet}
        aria-label={inPrintSet ? t.card.inPrintSet : t.card.addToPrintSet}
        aria-pressed={inPrintSet}
        className="absolute top-1 right-1 sm:top-2.5 sm:right-2.5 z-10 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] before:content-[''] before:absolute before:-inset-2"
      >
        <span
          className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors ${
            inPrintSet
              ? 'bg-[#2A9D8F] text-white hover:bg-[#21867A]'
              : 'bg-[#E63946] text-white hover:bg-[#D62839]'
          }`}
        >
          {inPrintSet ? (
            <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={2.75} />
          ) : (
            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={2.75} />
          )}
        </span>
      </button>

      {/* Printable Dashed Cut-Out Artwork Frame -> Navigates to /:locale/page/:slug */}
      <a
        href={pageHref}
        onClick={handleSheetLinkClick}
        aria-label={`View and download ${title}`}
        className="relative w-full aspect-[3/4] rounded-lg sm:rounded-xl bg-white border-[1.5px] border-dashed border-[#CBD5E1] dark:border-slate-600 p-0.5 sm:p-1.5 flex items-center justify-center overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0.5 sm:inset-1.5 rounded-md sm:rounded-lg skeleton-shimmer transition-opacity duration-300 ease-out ${
            previewSrc && imgLoaded ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {previewSrc ? (
          <img
            ref={imgRef}
            src={previewSrc}
            alt={title}
            width={375}
            height={500}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'low'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              const img = e.currentTarget;
              if (!sheet.sourcePdfUrl && img.src !== fallbackArtUri) img.src = fallbackArtUri;
              setImgLoaded(true);
            }}
            className={`relative w-full h-full object-contain contrast-[1.15] transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.03] ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <span className="sr-only">Loading preview...</span>
        )}
      </a>

      {/* Title & Compact Metadata */}
      <div className="mt-2 sm:mt-3 flex-1 flex flex-col">
        <h3 className="text-[13px] sm:text-[15px] font-bold text-[#1E293B] dark:text-slate-100 leading-snug line-clamp-2 min-h-[2.3em]">
          <a
            href={pageHref}
            onClick={handleSheetLinkClick}
            className="hover:text-[#E63946] transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {title}
          </a>
        </h3>
        <div className="mt-0.5 sm:mt-1 flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-[#64748B] dark:text-slate-400 truncate">
          <span className="truncate">{difficultyLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{sheet.ageRange}</span>
        </div>

        {/* Bottom Actions: Sleek Single-Column Vertical Stack */}
        <div className="mt-auto pt-2 sm:pt-3 flex flex-col gap-1.5 w-full">
          <button
            type="button"
            onClick={() => onColorOnline(sheet)}
            aria-label={`${t.card.colorOnline}: ${title}`}
            className="w-full h-7 md:h-9 py-1 px-2.5 md:px-3 rounded-md md:rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-600 hover:text-white hover:border-rose-600 active:bg-rose-600 active:text-white dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 dark:hover:bg-rose-500 dark:hover:text-white dark:hover:border-rose-500 text-xs font-medium md:font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Paintbrush className="w-3.5 h-3.5 shrink-0" />
            <span className="md:hidden">{t.card.colorShort}</span>
            <span className="hidden md:inline truncate">{t.card.colorOnline}</span>
          </button>

          <a
            href={pageHref}
            onClick={handleSheetLinkClick}
            aria-label={`${t.card.downloadPdf}: ${title}`}
            className="w-full h-7 md:h-9 py-1 px-2.5 md:px-3 rounded-md md:rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800 text-xs font-medium md:font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="md:hidden">PDF</span>
            <span className="hidden md:inline truncate">{t.card.downloadPdf}</span>
          </a>
        </div>
      </div>
    </article>
  );
};
