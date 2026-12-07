import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  FilePlus2,
  PanelRightClose,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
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
  onSelectSheet: (sheet: ColoringSheet) => void;
  onSelectBlankCanvas: () => void;
  onClose: () => void;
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
      className="w-full h-full object-contain p-1.5 select-none pointer-events-none"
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
        label: t.categories[id] || id,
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
      const catLabel = (t.categories[s.category] || s.category).toLowerCase();
      const tagsMatch = s.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      return (
        localizedTitle.includes(normalizedQuery) ||
        englishTitle.includes(normalizedQuery) ||
        catLabel.includes(normalizedQuery) ||
        tagsMatch
      );
    });
  }, [sheets, selectedCategory, normalizedQuery, locale, t.categories]);

  return (
    <aside
      data-studio-ui="true"
      aria-label="Coloring Pages Picker"
      className="h-full w-full flex flex-col bg-[#FAF8F5] dark:bg-[#0F172A] text-[#0F1E36] dark:text-slate-100 border-l border-[#CBD5E1] dark:border-slate-800 select-none"
    >
      {/* Panel Header */}
      <div className="px-3.5 pt-3 pb-2.5 border-b border-[#E2E8F0] dark:border-slate-800 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#E63946] shrink-0" />
            <h2 className="text-xs sm:text-sm font-extrabold tracking-tight truncate">
              Coloring Pages
            </h2>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-[#475569] dark:text-slate-300 tabular-nums shrink-0">
              {sheets.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Collapse Coloring Pages panel"
            title="Hide Coloring Pages panel"
            className="w-7 h-7 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] dark:text-slate-300 transition-colors cursor-pointer shrink-0"
          >
            <PanelRightClose className="w-4 h-4 hidden lg:block" />
            <X className="w-4 h-4 lg:hidden" />
          </button>
        </div>

        {/* Compact Search Box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search coloring pages..."
            aria-label="Search coloring pages"
            className="w-full h-8 pl-8 pr-7 rounded-lg bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs font-semibold text-[#0F1E36] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2A9D8F]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="w-5 h-5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Category Filter Strip */}
        {availableCategories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`h-7 px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#0F1E36] text-white dark:bg-white dark:text-[#0F1E36]'
                  : 'bg-white dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              All
            </button>
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#2A9D8F] text-white'
                      : 'bg-white dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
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
      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2.5">
          {/* Blank Canvas Quick Card */}
          {showBlankCard && (
            <button
              type="button"
              onClick={onSelectBlankCanvas}
              aria-pressed={isBlankCanvas}
              className={`group relative rounded-xl p-2 text-left transition-all cursor-pointer flex flex-col bg-white dark:bg-slate-900 border ${
                isBlankCanvas
                  ? 'border-[#2A9D8F] ring-2 ring-[#2A9D8F]/35 shadow-md'
                  : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#2A9D8F] hover:shadow-sm'
              }`}
            >
              {isBlankCanvas && (
                <span className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-[#2A9D8F] text-white flex items-center justify-center shadow-xs">
                  <Check className="w-3 h-3" />
                </span>
              )}
              <div className="w-full aspect-[8.5/11] rounded-lg bg-white border-2 border-dashed border-[#CBD5E1] group-hover:border-[#2A9D8F] flex flex-col items-center justify-center gap-1.5 text-[#64748B] group-hover:text-[#2A9D8F] transition-colors">
                <FilePlus2 className="w-6 h-6" />
                <span className="text-[10px] font-bold">White Sheet</span>
              </div>
              <div className="mt-1.5 text-[11px] font-extrabold text-[#0F1E36] dark:text-slate-100 leading-tight line-clamp-2">
                Blank Canvas
              </div>
            </button>
          )}

          {/* Available Site Coloring Pages */}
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
                className={`group relative rounded-xl p-2 text-left transition-all cursor-pointer flex flex-col bg-white dark:bg-slate-900 border ${
                  isActive
                    ? 'border-[#E63946] ring-2 ring-[#E63946]/35 shadow-md'
                    : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946] hover:shadow-sm'
                }`}
              >
                {isActive && (
                  <span className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-[#E63946] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <div className="w-full aspect-[8.5/11] rounded-lg bg-white border border-[#E2E8F0] overflow-hidden flex items-center justify-center">
                  <StudioPageThumb sheet={item} title={itemTitle} />
                </div>
                <div className="mt-1.5 text-[11px] font-extrabold text-[#0F1E36] dark:text-slate-100 leading-tight line-clamp-2 group-hover:text-[#E63946] transition-colors">
                  {itemTitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {!showBlankCard && filteredSheets.length === 0 && (
          <div className="py-10 px-3 text-center space-y-2">
            <p className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              No coloring pages matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="h-8 px-3 rounded-lg bg-[#0F1E36] text-white text-xs font-bold cursor-pointer hover:bg-[#1E293B] transition-colors"
            >
              Show All Pages
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
