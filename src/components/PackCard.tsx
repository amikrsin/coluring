import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { Locale, PackWithSheets } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import { normalizeThemeLabel } from '../data/catalog-store';
import { renderPdfThumbnailDataUrl } from '../utils/pdf-canvas';

interface PackCardProps {
  pack: PackWithSheets;
  locale: Locale;
  t: TranslationDictionary;
  priority?: boolean;
  showGrowthBadge?: boolean;
  onOpenPack: (slug: string) => void;
}

export const PackCard: React.FC<PackCardProps> = ({
  pack,
  locale,
  t,
  priority = false,
  onOpenPack,
}) => {
  const title = getText(pack.title, locale);
  const leadSheet = pack.sheets[0];
  const fallbackUri = leadSheet ? getLineArtDataUri(leadSheet.id) : '';
  const [pdfThumb, setPdfThumb] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!leadSheet?.sourcePdfUrl) {
      setPdfThumb(null);
      return;
    }
    let cancelled = false;
    renderPdfThumbnailDataUrl(leadSheet.sourcePdfUrl, 380)
      .then((url) => {
        if (!cancelled) setPdfThumb(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [leadSheet?.sourcePdfUrl]);

  const previewSrc = leadSheet?.sourcePdfUrl
    ? pdfThumb || ''
    : leadSheet?.thumbnailUrl || '';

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
  }, [previewSrc, pack.slug]);

  const sheetCountLabel =
    pack.sheets.length >= 3
      ? `${pack.sheets.length} ${t.card.pages}`
      : t.card.packLabel;

  return (
    <div className="group relative pb-2 sm:pb-2.5 flex flex-col">
      {/* Stacked multi-sheet paper layers peeking beneath the main bundle card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 sm:inset-x-4 bottom-0 h-5 rounded-b-xl sm:rounded-b-2xl bg-[#D7ECE8] dark:bg-teal-950/55 border border-[#A5D7CE] dark:border-teal-800/60 transition-transform duration-200 group-hover:translate-y-0.5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1.5 sm:inset-x-2 bottom-1 sm:bottom-1.5 h-5 rounded-b-xl sm:rounded-b-2xl bg-[#E7F5F2] dark:bg-teal-950/80 border border-[#BCE2DB] dark:border-teal-800/80 transition-transform duration-200 group-hover:translate-y-0.5"
      />

      <article
        onClick={() => onOpenPack(pack.slug)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenPack(pack.slug);
          }
        }}
        className="relative z-10 flex-1 bg-[#F4FBF9] dark:bg-[#0E1E26] rounded-xl sm:rounded-2xl border border-[#BFE3DC] dark:border-teal-800/75 hover:border-[#2A9D8F] dark:hover:border-teal-500 p-2 sm:p-3.5 md:p-4 flex flex-col paper-card-shadow transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A9D8F]"
      >
        {/* Artwork Preview Frame with stacked inner corner edge & top-right Pack Sheet Count Pill */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 inset-x-2 h-2.5 rounded-t-lg bg-white/90 dark:bg-slate-800 border border-b-0 border-[#BFE3DC] dark:border-teal-700/70"
          />
          <div className="relative w-full aspect-[3/4] rounded-lg sm:rounded-xl bg-white border border-[#CBE7E1] dark:border-teal-800/80 p-0.5 sm:p-1.5 flex items-center justify-center overflow-hidden shadow-[0_2px_6px_rgba(15,30,54,0.05)]">
            {/* Prominent Top-Right Pack Badge Pill */}
            <span className="absolute top-1 right-1 sm:top-2 sm:right-2 z-10 inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[#0F1E36]/92 dark:bg-[#2A9D8F] text-white text-[9.5px] sm:text-[11px] font-extrabold leading-tight tracking-tight shadow-sm whitespace-nowrap tabular-nums">
              <Layers className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 text-[#6FD8C8] dark:text-white" />
              <span>{sheetCountLabel}</span>
            </span>

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0.5 sm:inset-1.5 rounded-md sm:rounded-lg skeleton-shimmer transition-opacity duration-300 ease-out ${
                leadSheet && previewSrc && imgLoaded ? 'opacity-0' : 'opacity-100'
              }`}
            />
            {leadSheet && previewSrc ? (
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
                  if (!leadSheet.sourcePdfUrl && img.src !== fallbackUri) img.src = fallbackUri;
                  setImgLoaded(true);
                }}
                className={`relative w-full h-full object-contain contrast-[1.2] transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.04] ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <span className="sr-only">Loading preview...</span>
            )}
          </div>
        </div>

        {/* Pack Metadata & Distinct Full-Width Bottom Action Button */}
        <div className="mt-2.5 sm:mt-3.5 flex-1 flex flex-col">
          <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#1B7A6E] dark:text-[#6FD8C8] truncate">
            <span className="truncate">
              {normalizeThemeLabel(t.categories[pack.category] || pack.category)}
            </span>
          </div>

          <h3 className="mt-0.5 sm:mt-1 text-[13px] sm:text-[15px] font-extrabold text-[#0F1E36] dark:text-slate-100 leading-snug line-clamp-2 min-h-[2.4em] group-hover:text-[#E63946] dark:group-hover:text-[#6FD8C8] transition-colors">
            {title}
          </h3>

          <div className="mt-auto pt-2.5 sm:pt-3">
            <span className="w-full min-h-[40px] sm:min-h-[42px] px-2.5 sm:px-3.5 rounded-xl bg-[#0F1E36] group-hover:bg-[#193052] dark:bg-[#2A9D8F] dark:group-hover:bg-[#228579] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors shadow-xs whitespace-nowrap">
              <span className="truncate">{t.card.openPack}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </article>
    </div>
  );
};
