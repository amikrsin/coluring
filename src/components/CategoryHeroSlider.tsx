import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Paintbrush, Eye } from 'lucide-react';
import { ColoringSheet, Locale } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import { renderPdfThumbnailDataUrl } from '../utils/pdf-canvas';

interface CategoryHeroSliderProps {
  sheets: ColoringSheet[];
  categoryLabel: string;
  locale: Locale;
  t: TranslationDictionary;
  onOpenSheet: (sheet: ColoringSheet) => void;
  onColorOnline: (sheet: ColoringSheet) => void;
}

const MAX_SLIDES = 8;
const AUTO_ADVANCE_MS = 4500;

export const CategoryHeroSlider: React.FC<CategoryHeroSliderProps> = ({
  sheets,
  categoryLabel,
  locale,
  t,
  onOpenSheet,
  onColorOnline,
}) => {
  const slides = sheets.slice(0, MAX_SLIDES);
  const slideCount = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pdfThumbs, setPdfThumbs] = useState<Record<string, string>>({});

  // Reset slide index when the category/filter sheet set changes
  const slidesKey = slides.map((s) => s.id).join('|');
  useEffect(() => {
    setActiveIndex(0);
  }, [slidesKey]);

  // Respect prefers-reduced-motion and auto-advance when 2+ slides exist
  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [slideCount, isPaused]);

  const activeSheet = slides[activeIndex] || slides[0];

  // Render PDF thumbnail on demand if the active slide is a PDF-only sheet
  useEffect(() => {
    if (!activeSheet) return;
    const hasDedicatedThumb = Boolean(
      activeSheet.thumbnailUrl &&
        !activeSheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
        !activeSheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
    );
    const needsPdfThumb = Boolean(activeSheet.sourcePdfUrl && !hasDedicatedThumb);
    if (!needsPdfThumb || !activeSheet.sourcePdfUrl || pdfThumbs[activeSheet.id]) {
      return;
    }

    let cancelled = false;
    renderPdfThumbnailDataUrl(activeSheet.sourcePdfUrl, 480)
      .then((url) => {
        if (!cancelled) {
          setPdfThumbs((prev) => ({ ...prev, [activeSheet.id]: url }));
        }
      })
      .catch(() => {
        // Silent fallback
      });

    return () => {
      cancelled = true;
    };
  }, [activeSheet, pdfThumbs]);

  if (!activeSheet) return null;

  const title = getText(activeSheet.title, locale);
  const fallbackArtUri = getLineArtDataUri(activeSheet.id);
  const hasDedicatedThumb = Boolean(
    activeSheet.thumbnailUrl &&
      !activeSheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
      !activeSheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
  );
  const needsPdfThumb = Boolean(activeSheet.sourcePdfUrl && !hasDedicatedThumb);
  const previewSrc = needsPdfThumb
    ? pdfThumbs[activeSheet.id] || ''
    : activeSheet.thumbnailUrl || fallbackArtUri;

  const difficultyLabel =
    activeSheet.difficulty === 'easy'
      ? t.card.easy
      : activeSheet.difficulty === 'detailed'
      ? t.card.detailed
      : t.card.medium;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${categoryLabel} coloring page previews`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="relative w-full max-w-[380px] mx-auto lg:ml-auto lg:mr-0"
    >
      {/* Subtle stacked-paper depth card behind the active sheet */}
      {slideCount > 1 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-4 -bottom-2.5 top-4 rounded-2xl bg-[#EAE5DC] dark:bg-slate-800/70 border border-[#CBD5E1]/70 dark:border-slate-700/80 rotate-[1.8deg] pointer-events-none"
        />
      )}

      {/* Active Preview Card */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-700/90 p-3.5 sm:p-4 shadow-[0_12px_32px_rgba(15,30,54,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
        {/* Top Header Row: quiet unboxed counter + category preview label */}
        <div className="flex items-center justify-between gap-2 mb-2.5 text-xs font-semibold text-[#64748B] dark:text-slate-400">
          <span className="truncate">
            Featured Preview · {categoryLabel}
          </span>
          <span className="tabular-nums font-bold text-[#0F1E36] dark:text-slate-200 shrink-0">
            {activeIndex + 1} / {slideCount}
          </span>
        </div>

        {/* Printable Sheet Image Frame with Prev/Next Overlay Controls */}
        <div className="relative group">
          <a
            href={`/page/${activeSheet.id}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onOpenSheet(activeSheet);
            }}
            aria-label={`Open ${title} coloring page`}
            className="block w-full aspect-[4/4.6] rounded-xl bg-white border-[1.5px] border-dashed border-[#CBD5E1] dark:border-slate-600 p-3.5 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
          >
            {previewSrc ? (
              <img
                key={activeSheet.id}
                src={previewSrc}
                alt={title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!activeSheet.sourcePdfUrl && img.src !== fallbackArtUri) {
                    img.src = fallbackArtUri;
                  }
                }}
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#64748B]">
                Rendering PDF preview...
              </div>
            )}
          </a>

          {slideCount > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous coloring page preview"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 hover:bg-[#0F1E36] hover:text-white dark:hover:bg-[#E63946] text-[#0F1E36] dark:text-slate-100 border border-[#CBD5E1] dark:border-slate-700 shadow-md flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next coloring page preview"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 hover:bg-[#0F1E36] hover:text-white dark:hover:bg-[#E63946] text-[#0F1E36] dark:text-slate-100 border border-[#CBD5E1] dark:border-slate-700 shadow-md flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Sheet Caption & Direct Quick Actions */}
        <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-[#0F1E36] dark:text-white truncate">
              {title}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
              {difficultyLabel} · {activeSheet.ageRange}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenSheet(activeSheet)}
              title="View & Download PDF"
              aria-label={`View and download ${title}`}
              className="h-9 px-3 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 hover:border-[#0F1E36] dark:hover:border-slate-500 text-[#0F1E36] dark:text-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>View</span>
            </button>
            <button
              type="button"
              onClick={() => onColorOnline(activeSheet)}
              title={t.card.colorOnline}
              aria-label={`Color ${title} online`}
              className="h-9 px-3 rounded-lg bg-[#E63946] hover:bg-[#D62839] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Paintbrush className="w-3.5 h-3.5 shrink-0" />
              <span>Color</span>
            </button>
          </div>
        </div>
      </div>

      {/* Clickable Slide Indicator Dots */}
      {slideCount > 1 && (
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {slides.map((sheet, idx) => {
            const isActive = idx === activeIndex;
            const slideTitle = getText(sheet.title, locale);
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show preview ${idx + 1}: ${slideTitle}`}
                aria-pressed={isActive}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] ${
                  isActive
                    ? 'w-6 bg-[#E63946]'
                    : 'w-2 bg-[#CBD5E1] dark:bg-slate-700 hover:bg-[#94A3B8] dark:hover:bg-slate-500'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
