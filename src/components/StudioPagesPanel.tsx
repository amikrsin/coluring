import React, { useEffect, useMemo, useState } from 'react';
import { Check, FilePlus2, Search, Sparkles, X } from 'lucide-react';
import { CategoryId, ColoringSheet, Locale } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import { renderPdfThumbnailDataUrl } from '../utils/pdf-canvas';

interface StudioPagesPanelProps {
  sheets: ColoringSheet[];
  activeSheetId: string;
  isBlankCanvas: boolean;
  locale: Locale;
  t: TranslationDictionary;
  variant?: 'modal' | 'drawer';
  onSelectSheet: (sheet: ColoringSheet) => void;
  onSelectBlankCanvas: () => void;
  onClose: () => void;
}

const FRIENDLY_CATEGORY_FALLBACKS: Record<string, string> = {
  'everyday-objects': 'Everyday Objects',
  'world-flags': 'World Flags',
  'food-fruits': 'Food & Fruits',
  'toddler-minimalist': 'Toddler & Minimalist',
  'seasons-holidays': 'Seasons & Holidays',
  'alphabet-numbers': 'Alphabet & Numbers',
  'fantasy-magic': 'Fantasy & Magic',
  'ocean-sea': 'Ocean & Sea',
  'space-planets': 'Space & Planets',
  'animals-pets': 'Animals & Pets',
};

function formatCategoryLabel(
  id: CategoryId,
  categoriesDict: Partial<Record<CategoryId, string>>
): string {
  const translated = categoriesDict[id];
  if (translated && !/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(translated.trim())) {
    return translated;
  }
  if (FRIENDLY_CATEGORY_FALLBACKS[id]) {
    return FRIENDLY_CATEGORY_FALLBACKS[id];
  }
  return id
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

const StudioPageThumb: React.FC<{
  sheet: ColoringSheet;
  title: string;
}> = React.memo(({ sheet, title }) => {
  const fallbackArtUri = useMemo(() => getLineArtDataUri(sheet.id), [sheet.id]);
  const [pdfThumb, setPdfThumb] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const hasDedicatedImageThumb = Boolean(
    sheet.thumbnailUrl &&
      !sheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
      !sheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
  );
  const needsPdfThumb = Boolean(sheet.sourcePdfUrl && !hasDedicatedImageThumb);

  useEffect(() => {
    setImgError(false);
    if (!needsPdfThumb || !sheet.sourcePdfUrl) {
      setPdfThumb(null);
      return;
    }
    let cancelled = false;
    renderPdfThumbnailDataUrl(sheet.sourcePdfUrl, 240)
      .then((url) => {
        if (!cancelled) setPdfThumb(url);
      })
      .catch(() => {
        // Fall back to line-art SVG silently
      });
    return () => {
      cancelled = true;
    };
  }, [needsPdfThumb, sheet.sourcePdfUrl, sheet.id]);

  const src = imgError
    ? fallbackArtUri
    : needsPdfThumb
    ? pdfThumb || fallbackArtUri
    : hasDedicatedImageThumb
    ? sheet.thumbnailUrl
    : sheet.lineArtUrl && !sheet.lineArtUrl.startsWith('/cdn/')
    ? sheet.lineArtUrl
    : fallbackArtUri;

  return (
    <img
      src={src}
      alt={title}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!imgError) setImgError(true);
      }}
      className="w-full h-full object-contain p-2 select-none pointer-events-none"
    />
  );
});

StudioPageThumb.displayName = 'StudioPageThumb';

export const StudioPagesPanel: React.FC<StudioPagesPanelProps> = ({
  sheets,
  activeSheetId,
  isBlankCanvas,
  locale,
  t,
  variant = 'modal',
  onSelectSheet,
  onSelectBlankCanvas,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');

  const availableCategories = useMemo(() => {
    const counts = new Map<CategoryId, number>();
    for (const s of sheets) {
      counts.set(s.category, (counts.get(s.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => ({
        id,
        count,
        label: formatCategoryLabel(id, t.categories),
      }));
  }, [sheets, t.categories]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const showBlankCard = useMemo(() => {
    if (selectedCategory !== 'all') return false;
    if (!normalizedQuery) return true;
    return (
      'blank canvas white page draw'.includes(normalizedQuery) ||
      'lienzo en blanco'.includes(normalizedQuery)
    );
  }, [selectedCategory, normalizedQuery]);

  const filteredSheets = useMemo(() => {
    return sheets.filter((s) => {
      if (selectedCategory !== 'all' && s.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const localizedTitle = getText(s.title, locale).toLowerCase();
      const englishTitle = (s.title.en || '').toLowerCase();
      const catLabel = formatCategoryLabel(s.category, t.categories).toLowerCase();
      const tagsMatch = s.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      return (
        localizedTitle.includes(normalizedQuery) ||
        englishTitle.includes(normalizedQuery) ||
        catLabel.includes(normalizedQuery) ||
        tagsMatch
      );
    });
  }, [sheets, selectedCategory, normalizedQuery, locale, t.categories]);

  const isModal = variant === 'modal';

  return (
    <div
      data-studio-ui="true"
      aria-label="Coloring Pages Library"
      className={`h-full w-full flex flex-col bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F1E36] dark:text-slate-100 select-none ${
        isModal
          ? 'rounded-2xl border border-[#CBD5E1] dark:border-slate-700 overflow-hidden shadow-2xl'
          : 'border-l border-[#CBD5E1] dark:border-slate-800'
      }`}
    >
      {/* Header */}
      <div className="px-4 sm:px-5 pt-4 pb-3 bg-white dark:bg-[#111C2D] border-b border-[#E2E8F0] dark:border-slate-800 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#FFF7ED] dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                  Coloring Pages
                </h2>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300 tabular-nums shrink-0">
                  {sheets.length}
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
                Pick a coloring page or start fresh on a blank white sheet
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Coloring Pages picker"
            className="w-9 h-9 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-[#475569] dark:text-slate-300 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dinosaurs, princesses, animals, flags..."
            aria-label="Search coloring pages"
            className="w-full h-10 pl-9 pr-9 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#0F1E36] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="w-7 h-7 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Title Case Category Filter Pills */}
        {availableCategories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`h-8 px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#F97316] text-white shadow-xs'
                  : 'bg-[#F1F5F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#E2E8F0] dark:hover:bg-slate-700'
              }`}
            >
              All ({sheets.length})
            </button>
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#F97316] text-white shadow-xs'
                      : 'bg-[#F1F5F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#E2E8F0] dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scrollable Coloring Pages Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
        <div
          className={`grid gap-3 ${
            isModal ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4' : 'grid-cols-2'
          }`}
        >
          {/* Blank Canvas Quick Card */}
          {showBlankCard && (
            <button
              type="button"
              onClick={onSelectBlankCanvas}
              aria-pressed={isBlankCanvas}
              className={`group relative rounded-xl p-2.5 text-left transition-all cursor-pointer flex flex-col bg-white dark:bg-slate-900 border ${
                isBlankCanvas
                  ? 'border-[#F97316] ring-2 ring-[#F97316]/30 shadow-md'
                  : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#F97316] hover:shadow-sm'
              }`}
            >
              {isBlankCanvas && (
                <span className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-[#F97316] text-white flex items-center justify-center shadow-xs">
                  <Check className="w-3 h-3" />
                </span>
              )}
              <div className="w-full aspect-[8.5/11] rounded-lg bg-white border-2 border-dashed border-[#CBD5E1] group-hover:border-[#F97316] flex flex-col items-center justify-center gap-1.5 text-[#64748B] group-hover:text-[#F97316] transition-colors">
                <FilePlus2 className="w-7 h-7" />
                <span className="text-[11px] font-bold">White Sheet</span>
              </div>
              <div className="mt-2 text-xs font-extrabold text-[#0F1E36] dark:text-slate-100 leading-tight line-clamp-2">
                Blank Canvas
              </div>
            </button>
          )}

          {/* Available Coloring Pages */}
          {filteredSheets.map((item) => {
            const itemTitle = getText(item.title, locale);
            const isActive = !isBlankCanvas && item.id === activeSheetId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSheet(item)}
                aria-pressed={isActive}
                title={`Color "${itemTitle}"`}
                className={`group relative rounded-xl p-2.5 text-left transition-all cursor-pointer flex flex-col bg-white dark:bg-slate-900 border ${
                  isActive
                    ? 'border-[#F97316] ring-2 ring-[#F97316]/30 shadow-md'
                    : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#F97316] hover:shadow-sm'
                }`}
              >
                {isActive && (
                  <span className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-[#F97316] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <div className="w-full aspect-[8.5/11] rounded-lg bg-white border border-[#E2E8F0] overflow-hidden flex items-center justify-center">
                  <StudioPageThumb sheet={item} title={itemTitle} />
                </div>
                <div className="mt-2 text-xs font-extrabold text-[#0F1E36] dark:text-slate-100 leading-tight line-clamp-2 group-hover:text-[#EA580C] dark:group-hover:text-orange-400 transition-colors">
                  {itemTitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {!showBlankCard && filteredSheets.length === 0 && (
          <div className="py-12 px-4 text-center space-y-2.5">
            <p className="text-sm font-bold text-[#64748B] dark:text-slate-400">
              No coloring pages matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="h-9 px-4 rounded-xl bg-[#F97316] text-white text-xs font-extrabold cursor-pointer hover:bg-[#EA580C] transition-colors"
            >
              Show All Pages
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
