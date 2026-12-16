import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  Sun,
  Moon,
  Globe,
  Menu,
  X,
  Flame,
  Trophy,
  Sparkles,
  Calendar,
  BookOpen,
  GraduationCap,
  Palette,
  PenTool,
  Wrench,
  GitFork,
  Calculator,
  Ruler,
} from 'lucide-react';
import {
  AdminCategoryItem,
  CategoryId,
  ColoringSheet,
  AdminHolidayTickerItem,
  Locale,
  PackWithSheets,
  PaperSize,
  ThemeMode,
} from '../types';
import {
  SUPPORTED_LOCALES,
  TranslationDictionary,
  getText,
} from '../i18n/translations';
import { normalizeThemeLabel, slugify } from '../data/catalog-store';
import { PWAInstallButton } from './PWAInstallButton';
import { getLineArtDataUri } from '../data/line-art';
import { getLetterTracingPath, getTracingLocalePack } from '../data/letter-tracing-i18n';
import { getMazeLocalePack, getMazeToolPath } from '../data/maze-i18n';
import { getMathLocalePack, getMathToolPath } from '../data/math-i18n';
import { getLinedPaperLocalePack, getLinedPaperToolPath } from '../data/lined-paper-i18n';
import { getToolsIndexPath } from '../data/tools-index-i18n';

const TOOLS_MENU_HEADING: Record<Locale, string> = {
  en: 'Free Printable Worksheet Tools',
  es: 'Herramientas imprimibles gratuitas',
  fr: 'Outils de fiches imprimables gratuits',
  de: 'Kostenlose Druck-Werkzeuge',
  pt: 'Ferramentas imprimíveis gratuitas',
  it: 'Strumenti stampabili gratuiti',
  nl: 'Gratis printbare werkblad-tools',
  pl: 'Darmowe narzędzia do druku',
};

const SearchThumb: React.FC<{ sheet?: ColoringSheet; alt: string }> = ({ sheet, alt }) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fallbackUri = sheet ? getLineArtDataUri(sheet.id) : '';
  const src = sheet
    ? sheet.thumbnailUrl &&
      !sheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
      !sheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
      ? sheet.thumbnailUrl
      : sheet.sourcePdfUrl
      ? fallbackUri
      : sheet.thumbnailUrl || fallbackUri
    : '';

  useEffect(() => {
    if (!src) {
      setLoaded(false);
      return;
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <span className="relative w-8 h-10 rounded-md bg-white border border-[#E2E8F0] dark:border-slate-700 p-0.5 flex items-center justify-center overflow-hidden shrink-0">
      {(!src || !loaded) && (
        <span
          aria-hidden="true"
          className="absolute inset-0.5 rounded skeleton-shimmer"
        />
      )}
      {src && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={(e) => {
            const img = e.currentTarget;
            if (fallbackUri && img.src !== fallbackUri) img.src = fallbackUri;
            setLoaded(true);
          }}
          className={`relative w-full h-full object-contain transition-opacity duration-200 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
};

interface HeaderProps {
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  theme: ThemeMode;
  packs: PackWithSheets[];
  sheets: ColoringSheet[];
  adminCategories?: AdminCategoryItem[];
  holidayTicker?: AdminHolidayTickerItem[];
  isHomePage?: boolean;
  activeRoute: string;
  onNavigate: (path: string) => void;
  onChangeLocale: (locale: Locale) => void;
  onChangePaperSize: (size: PaperSize) => void;
  onToggleTheme: () => void;
  onOpenColorOnline: (sheet: ColoringSheet) => void;
}

const COLORING_MEGA_CATEGORIES: { id: CategoryId; hot?: boolean }[] = [
  { id: 'dinosaurs', hot: true },
  { id: 'fantasy', hot: true },
  { id: 'animals' },
  { id: 'space' },
  { id: 'vehicles' },
  { id: 'holidays' },
  { id: 'mandalas' },
  { id: 'worksheets' },
  { id: 'calendars' },
  { id: 'teachers' },
];

export const Header: React.FC<HeaderProps> = ({
  locale,
  t,
  paperSize,
  theme,
  packs,
  sheets,
  adminCategories,
  holidayTicker,
  isHomePage = false,
  activeRoute,
  onNavigate,
  onChangeLocale,
  onChangePaperSize,
  onToggleTheme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [openMenu, setOpenMenu] = useState<'coloring' | 'holidays' | 'tools' | 'lang' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const topHeaderRef = useRef<HTMLElement>(null);
  const secondaryNavRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isHomePage) {
      setScrolledPastHero(true);
      return;
    }
    const handleScroll = () => {
      setScrolledPastHero(window.scrollY > 340);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  const showHeaderSearch = !isHomePage || scrolledPastHero;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideHeader =
        topHeaderRef.current?.contains(target) ||
        secondaryNavRef.current?.contains(target) ||
        mobileDrawerRef.current?.contains(target);
      if (!insideHeader) {
        setOpenMenu(null);
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenMenu(null);
  }, [activeRoute]);

  const searchResults = searchQuery.trim().length > 0
    ? {
        packs: packs
          .filter((p) => {
            const hay = `${getText(p.title, locale)} ${p.title.en} ${p.tags.join(' ')}`.toLowerCase();
            return hay.includes(searchQuery.trim().toLowerCase());
          })
          .slice(0, 4),
        sheets: sheets
          .filter((s) => {
            const hay = `${getText(s.title, locale)} ${s.title.en} ${s.tags.join(' ')}`.toLowerCase();
            return hay.includes(searchQuery.trim().toLowerCase());
          })
          .slice(0, 4),
      }
    : { packs: [], sheets: [] };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchFocused(false);
    onNavigate(`/${locale}/search?q=${encodeURIComponent(q)}`);
  };

  const countByCategory = (cat: string) =>
    sheets.filter((s) => s.category === cat).length;

  // Sync ALL populated themes into the "Coloring Pages" mega-menu (no artificial 8-item cap or excluded themes)
  const megaCategories = (() => {
    const seen = new Set<string>();
    const list: {
      id: string;
      label: string;
      hot: boolean;
      count: number;
      subcategories: string[];
    }[] = [];

    const sourceCats =
      adminCategories && adminCategories.length > 0
        ? adminCategories.map((c) => ({
            id: c.id,
            label: normalizeThemeLabel(
              (t.categories as Record<string, string>)[c.id] || c.label
            ),
            hot: Boolean(c.isHot),
            subcategories: c.subcategories.filter((sub) =>
              sheets.some((s) => s.category === c.id && s.subcategory === sub)
            ),
          }))
        : COLORING_MEGA_CATEGORIES.map((c) => ({
            id: c.id,
            label: normalizeThemeLabel(t.categories[c.id]),
            hot: Boolean(c.hot),
            subcategories: [] as string[],
          }));

    for (const c of sourceCats) {
      const count = countByCategory(c.id);
      if (count > 0 && !seen.has(c.id)) {
        seen.add(c.id);
        list.push({ ...c, count });
      }
    }

    // Append any dynamically populated themes present in sheets (e.g., Everyday Objects, Toddler & Minimalist, Flowers)
    for (const sheet of sheets) {
      if (!seen.has(sheet.category)) {
        const count = countByCategory(sheet.category);
        if (count > 0) {
          seen.add(sheet.category);
          const fallbackLabel = sheet.category
            .split('-')
            .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
            .join(' ');
          list.push({
            id: sheet.category,
            label: normalizeThemeLabel(
              (t.categories as Record<string, string>)[sheet.category] || fallbackLabel
            ),
            hot: false,
            count,
            subcategories: [],
          });
        }
      }
    }
    return list;
  })();

  const holidayPacks = packs.filter(
    (p) => p.category === 'holidays' && p.sheets.length > 0
  );

  // Build rich seasonal links for the Holidays dropdown (subcategories + holiday packs + ticker events)
  const holidayDropdownLinks = (() => {
    const items: { key: string; title: string; subtitle: string; path: string }[] = [];
    const seenTitles = new Set<string>();

    // 1. Direct holiday subcategories that have sheets (e.g., Christmas, Thanksgiving, New Year's Day, Valentine's Day)
    const holidaySheets = sheets.filter((s) => s.category === 'holidays');
    const subCounts = new Map<string, number>();
    for (const hs of holidaySheets) {
      if (hs.subcategory) {
        subCounts.set(hs.subcategory, (subCounts.get(hs.subcategory) || 0) + 1);
      }
    }
    for (const [subName, count] of subCounts.entries()) {
      const key = subName.toLowerCase();
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        items.push({
          key: `sub-${slugify(subName)}`,
          title: subName,
          subtitle: count >= 3 ? `${count} ${t.card.pages} · 300 DPI PDF` : '300 DPI PDF',
          path: `/${locale}/category/holidays/${slugify(subName)}`,
        });
      }
    }

    // 2. Named holiday packs
    for (const pack of holidayPacks) {
      const title = getText(pack.title, locale);
      const key = title.toLowerCase();
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        items.push({
          key: `pack-${pack.slug}`,
          title,
          subtitle: pack.sheets.length >= 3 ? `${pack.sheets.length} ${t.card.pages}` : 'Printable Pack',
          path: `/${locale}/coloring-pages/${pack.slug}`,
        });
      }
    }

    // 3. Direct seasonal highlights from holidayTicker (Christmas, New Year's Day, Valentine's Day, etc.)
    if (holidayTicker && holidayTicker.length > 0) {
      for (const evt of holidayTicker) {
        const key = evt.title.toLowerCase();
        if (!seenTitles.has(key) && items.length < 6) {
          seenTitles.add(key);
          const matchingPack = packs.find((p) => p.slug === evt.categorySlug);
          const matchingSub = Array.from(subCounts.keys()).find(
            (sub) => slugify(sub) === slugify(evt.title) || slugify(sub) === evt.categorySlug
          );
          const path = matchingSub
            ? `/${locale}/category/holidays/${slugify(matchingSub)}`
            : matchingPack
            ? `/${locale}/coloring-pages/${matchingPack.slug}`
            : `/${locale}/search?q=${encodeURIComponent(evt.title)}`;
          items.push({
            key: `evt-${evt.id}`,
            title: evt.title,
            subtitle: `${t.nav.holidays} · Free 300 DPI PDF`,
            path,
          });
        }
      }
    }

    return items.slice(0, 6);
  })();

  const hasHolidays = countByCategory('holidays') > 0;
  const hasHolidaysDropdown = holidayDropdownLinks.length >= 2;
  const hasWorksheets = countByCategory('worksheets') > 0;
  const hasCalendars = countByCategory('calendars') > 0;
  const hasTeachers = countByCategory('teachers') > 0;

  const toolsLabel = getTracingLocalePack(locale).ui.tools;
  const toolsHubPath = getToolsIndexPath(locale);
  const isToolsRoute =
    activeRoute === 'tools-index' ||
    activeRoute === 'tool-letter-tracing' ||
    activeRoute === 'tool-maze' ||
    activeRoute === 'tool-math' ||
    activeRoute === 'tool-lined-paper';

  return (
    <>
      {/* Sticky Deep Navy Utility Chrome (64px) — direct child of page container so sticky top-0 stays pinned */}
      <header
        ref={topHeaderRef}
        className="no-print sticky top-0 z-40 h-16 w-full max-w-full bg-[#0F1E36] text-white border-b border-white/10 shadow-sm"
      >
        <div className="max-w-[1280px] mx-auto h-full px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4 min-w-0">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate(`/${locale}/`)}
            className="flex items-center gap-1.5 sm:gap-2.5 text-left whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB703] rounded-lg"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#E63946] flex items-center justify-center shadow-sm shrink-0">
              <Palette className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.4} />
            </span>
            <span className="text-[17px] sm:text-xl font-extrabold tracking-tight text-white">
              Clorzilla
            </span>
          </button>

          {/* Live Header Search Bar (hidden at top of homepage so hero search isn't duplicated above the fold) */}
          {showHeaderSearch ? (
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex-1 min-w-0 max-w-md hidden md:block"
            >
            <div className="relative flex items-center">
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                aria-label={t.nav.searchPlaceholder}
                className="w-full h-10 pl-4 pr-11 rounded-full bg-white text-[#1E293B] placeholder:text-[#64748B] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FFB703]"
              />
              <button
                type="submit"
                aria-label={t.hero.searchButton}
                className="absolute right-1.5 w-7 h-7 rounded-full bg-[#E63946] hover:bg-[#D62839] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </div>

            {/* Instant Search Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 rounded-2xl border border-[#E2E8F0] dark:border-slate-700 shadow-2xl overflow-hidden z-50">
                {searchResults.packs.length === 0 && searchResults.sheets.length === 0 ? (
                  <div className="p-4 text-sm text-[#64748B] dark:text-slate-400">
                    No matching coloring pages for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                    {searchResults.packs.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-xs font-bold text-[#64748B] dark:text-slate-400">
                          Collections
                        </div>
                        {searchResults.packs.map((pack) => (
                          <button
                            key={pack.slug}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              setSearchQuery('');
                              onNavigate(`/${locale}/coloring-pages/${pack.slug}`);
                            }}
                            className="w-full px-2.5 py-2 rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-slate-800 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <SearchThumb
                                sheet={pack.sheets[0]}
                                alt={getText(pack.title, locale)}
                              />
                              <span className="text-sm font-semibold truncate">
                                {getText(pack.title, locale)}
                              </span>
                            </span>
                            {pack.sheets.length >= 3 && (
                              <span className="text-xs text-[#64748B] dark:text-slate-400 shrink-0 ml-2 tabular-nums">
                                {pack.sheets.length} {t.card.pages}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.sheets.length > 0 && (
                      <div className="p-2">
                        <div className="px-2.5 py-1 text-xs font-bold text-[#64748B] dark:text-slate-400">
                          Coloring Sheets
                        </div>
                        {searchResults.sheets.map((sheet) => (
                          <button
                            key={sheet.id}
                            type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                setSearchQuery('');
                                onNavigate(`/${locale}/page/${sheet.id}`);
                              }}
                              className="w-full px-2.5 py-2 rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-slate-800 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <SearchThumb
                                  sheet={sheet}
                                  alt={getText(sheet.title, locale)}
                                />
                                <span className="text-sm font-medium truncate">
                                  {getText(sheet.title, locale)}
                                </span>
                              </span>
                              <span className="text-xs font-bold text-[#E63946] shrink-0 ml-2">
                                View &amp; PDF
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </form>
          ) : (
            <div className="hidden md:block flex-1" aria-hidden="true" />
          )}

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-2 min-w-0 shrink-0">
            {/* Direct Top-Bar Tools Link (consistent across all routes & fits 375px without overflow) */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setMobileMenuOpen(false);
                onNavigate(toolsHubPath);
              }}
              aria-current={isToolsRoute ? 'page' : undefined}
              className={`h-8 sm:h-9 px-2 sm:px-3 max-w-[108px] sm:max-w-none rounded-full border text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap cursor-pointer min-w-0 ${
                isToolsRoute
                  ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                  : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
              }`}
            >
              <Wrench className={`w-3.5 h-3.5 shrink-0 ${isToolsRoute ? 'text-white' : 'text-[#6FD8C8]'}`} />
              <span className="truncate">{toolsLabel}</span>
            </button>

            {/* In-App PWA Install Prompt (Desktop >= 1024px; available inside drawer on mobile/tablet) */}
            <PWAInstallButton variant="header" t={t} />

            {/* A4 / US Letter Toggle (Desktop >= 1024px; available inside drawer on mobile/tablet) */}
            <div
              role="group"
              aria-label={t.pack.paperFormat}
              className="hidden lg:flex items-center bg-white/10 rounded-full p-0.5 border border-white/15 shrink-0"
            >
              <button
                type="button"
                onClick={() => onChangePaperSize('a4')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  paperSize === 'a4'
                    ? 'bg-[#2A9D8F] text-white shadow-sm'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                A4
              </button>
              <button
                type="button"
                onClick={() => onChangePaperSize('letter')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  paperSize === 'letter'
                    ? 'bg-[#2A9D8F] text-white shadow-sm'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {t.pack.usLetter}
              </button>
            </div>

            {/* Language Switcher */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'lang' ? null : 'lang')}
                aria-label="Language"
                aria-expanded={openMenu === 'lang'}
                className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#FFB703] shrink-0" />
                <span>{locale.toUpperCase()}</span>
                <ChevronDown className="w-3 h-3 opacity-80 shrink-0" />
              </button>

              {openMenu === 'lang' && (
                <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-900 text-[#1E293B] dark:text-slate-100 rounded-xl border border-[#E2E8F0] dark:border-slate-700 shadow-2xl py-1.5 z-50">
                  {SUPPORTED_LOCALES.map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onChangeLocale(loc.code);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between hover:bg-[#FAF8F5] dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                        loc.code === locale ? 'font-bold text-[#E63946]' : 'font-medium'
                      }`}
                    >
                      <span>{loc.nativeName}</span>
                      <span className="text-xs text-[#64748B] dark:text-slate-400">{loc.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Light / Dark Toggle (visible on sm+; moved inside drawer on 375px phones to prevent overflow) */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden sm:flex w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FFB703]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-200" />
              )}
            </button>

            {/* Mobile / Tablet Nav Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Mega-Menu Category Strip (Non-sticky to preserve viewport space) */}
      <nav
        ref={secondaryNavRef}
        aria-label="Main categories"
        className="no-print relative bg-white dark:bg-[#111C2D] border-b border-[#E2E8F0] dark:border-slate-800 hidden lg:block z-30"
      >
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigate(`/${locale}/top`);
              }}
              className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeRoute === 'top'
                  ? 'bg-[#E63946] text-white'
                  : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-[#FFB703]" />
              {t.nav.top}
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigate(`/${locale}/trending`);
              }}
              className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeRoute === 'trending'
                  ? 'bg-[#E63946] text-white'
                  : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
              }`}
            >
              <Flame
                className={`w-3.5 h-3.5 ${
                  activeRoute === 'trending' ? 'text-white' : 'text-[#E63946]'
                }`}
              />
              {t.nav.trending}
            </button>

            {/* Coloring Pages Mega Dropdown */}
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'coloring' ? null : 'coloring')}
              className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                openMenu === 'coloring'
                  ? 'bg-[#E63946] text-white'
                  : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t.nav.coloringPages}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openMenu === 'coloring' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Holidays Mega Dropdown (or direct link when fewer than 2 seasonal entries exist) */}
            {hasHolidays &&
              (hasHolidaysDropdown ? (
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'holidays' ? null : 'holidays')}
                  className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    openMenu === 'holidays' || activeRoute === 'category:holidays'
                      ? 'bg-[#E63946] text-white'
                      : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
                  }`}
                >
                  {t.nav.holidays}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openMenu === 'holidays' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(`/${locale}/category/holidays`);
                  }}
                  className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    activeRoute === 'category:holidays'
                      ? 'bg-[#E63946] text-white'
                      : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
                  }`}
                >
                  {t.nav.holidays}
                </button>
              ))}

            {hasWorksheets && (
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate(`/${locale}/category/worksheets`);
                }}
                className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeRoute === 'category:worksheets'
                    ? 'bg-[#2A9D8F] text-white'
                    : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                {t.nav.worksheets}
              </button>
            )}

            {hasCalendars && (
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate(`/${locale}/category/calendars`);
                }}
                className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeRoute === 'category:calendars'
                    ? 'bg-[#2A9D8F] text-white'
                    : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                {t.nav.calendars}
              </button>
            )}

            {hasTeachers && (
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate(`/${locale}/category/teachers`);
                }}
                className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeRoute === 'category:teachers'
                    ? 'bg-[#2A9D8F] text-white'
                    : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                {t.nav.forTeachers}
              </button>
            )}

            {/* Tools Dropdown */}
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'tools' ? null : 'tools')}
              aria-expanded={openMenu === 'tools'}
              className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                openMenu === 'tools' || isToolsRoute
                  ? 'bg-[#2A9D8F] text-white'
                  : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              {toolsLabel}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openMenu === 'tools' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigate(`/${locale}/guides`);
              }}
              className={`h-8 px-3.5 rounded-full text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeRoute === 'guides' || activeRoute === 'guide'
                  ? 'bg-[#2A9D8F] text-white'
                  : 'text-[#1E293B] dark:text-slate-200 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t.nav.guides}
            </button>
          </div>

          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap">
            {t.hero.freeNote}
          </span>
        </div>

        {/* Mega Dropdown Drawer: Coloring Pages */}
        {openMenu === 'coloring' && (
          <div className="absolute left-0 right-0 bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 shadow-2xl z-40">
            <div className="max-w-[1280px] mx-auto px-8 py-6 grid grid-cols-12 gap-8">
              <div className="col-span-5">
                <h3 className="text-xs font-extrabold text-[#64748B] dark:text-slate-400 mb-3">
                  {t.sections.browseByTheme}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {megaCategories.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate(`/${locale}/category/${item.id}`);
                      }}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#FAF8F5] dark:hover:bg-slate-800 text-left transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[#1E293B] dark:text-slate-100">
                        {item.label}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs tabular-nums text-[#64748B] dark:text-slate-400">
                        {item.hot && (
                          <span className="text-[11px] font-extrabold text-[#E63946]">HOT</span>
                        )}
                        {countByCategory(item.id) >= 3 && (
                          <span>{countByCategory(item.id)}</span>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-7 border-l border-[#E2E8F0] dark:border-slate-800 pl-8">
                <h3 className="text-xs font-extrabold text-[#64748B] dark:text-slate-400 mb-3">
                  Featured Printable Packs
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {packs.slice(0, 4).map((pack) => (
                    <button
                      key={pack.slug}
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate(`/${locale}/coloring-pages/${pack.slug}`);
                      }}
                      className="p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946] dark:hover:border-[#E63946] bg-[#FAF8F5] dark:bg-slate-800/60 text-left transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-bold text-[#1E293B] dark:text-slate-100 truncate">
                        {getText(pack.title, locale)}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                        {pack.sheets.length >= 3
                          ? `${pack.sheets.length} ${t.card.pages} · 300 DPI PDF`
                          : 'Printable Pack · 300 DPI PDF'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mega Dropdown Drawer: Holidays (Direct Seasonal Links + Browse All) */}
        {openMenu === 'holidays' && hasHolidaysDropdown && (
          <div className="absolute left-0 right-0 bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 shadow-2xl z-40">
            <div className="max-w-[1280px] mx-auto px-8 py-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-extrabold text-[#64748B] dark:text-slate-400">
                  {t.categories.holidays}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(`/${locale}/category/holidays`);
                  }}
                  className="text-xs font-extrabold text-[#E63946] hover:underline cursor-pointer"
                >
                  {t.sections.viewAll} →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3.5">
                {holidayDropdownLinks.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigate(item.path);
                    }}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946] bg-[#FAF8F5] dark:bg-slate-800/50 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-bold text-[#1E293B] dark:text-slate-100 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 mt-1 truncate">
                      {item.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mega Dropdown Drawer: Free Printable Tools */}
        {openMenu === 'tools' && (() => {
          const tracingPack = getTracingLocalePack(locale);
          const mazePack = getMazeLocalePack(locale);
          const mathPack = getMathLocalePack(locale);
          const linedPack = getLinedPaperLocalePack(locale);
          return (
          <div className="absolute left-0 right-0 bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 shadow-2xl z-40">
            <div className="max-w-[1280px] mx-auto px-8 py-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-extrabold text-[#64748B] dark:text-slate-400">
                  {TOOLS_MENU_HEADING[locale]}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(toolsHubPath);
                  }}
                  className="text-xs font-extrabold text-[#E63946] hover:underline cursor-pointer"
                >
                  {t.sections.viewAll} →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(getLetterTracingPath(locale));
                  }}
                  className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2A9D8F] bg-[#FAF8F5] dark:bg-slate-800/50 text-left transition-colors cursor-pointer flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#2A9D8F]/15 text-[#2A9D8F] flex items-center justify-center shrink-0">
                    <PenTool className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                      {tracingPack.ui.pageTitle}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                      {tracingPack.ui.pageSubtitle}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(getMazeToolPath(locale));
                  }}
                  className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946] bg-[#FAF8F5] dark:bg-slate-800/50 text-left transition-colors cursor-pointer flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#E63946]/15 text-[#E63946] flex items-center justify-center shrink-0">
                    <GitFork className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                      {mazePack.ui.breadcrumbCurrent}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                      {mazePack.ui.subtitle}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(getMathToolPath(locale));
                  }}
                  className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#FFB703] bg-[#FAF8F5] dark:bg-slate-800/50 text-left transition-colors cursor-pointer flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#FFB703]/20 text-[#D97706] dark:text-[#FFB703] flex items-center justify-center shrink-0">
                    <Calculator className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                      {mathPack.ui.breadcrumbCurrent}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                      {mathPack.ui.subtitle}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate(getLinedPaperToolPath(locale));
                  }}
                  className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#0F1E36] dark:hover:border-[#94B8E5] bg-[#FAF8F5] dark:bg-slate-800/50 text-left transition-colors cursor-pointer flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#0F1E36]/10 dark:bg-sky-500/15 text-[#0F1E36] dark:text-sky-300 flex items-center justify-center shrink-0">
                    <Ruler className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                      {linedPack.ui.breadcrumbCurrent}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                      {linedPack.ui.subtitle}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
          );
        })()}
      </nav>

      {/* Mobile & Tablet Collapsible Drawer (< 1024px) anchored below sticky header */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="no-print lg:hidden fixed inset-0 top-16 z-30 bg-[#0F1E36]/40 backdrop-blur-[1px]"
          />
          <div
            ref={mobileDrawerRef}
            className="no-print lg:hidden fixed inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] w-full max-w-full overflow-x-hidden overflow-y-auto bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 px-3.5 sm:px-6 py-4 space-y-4 shadow-2xl"
          >
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileMenuOpen(false);
              }}
              className="relative flex items-center md:hidden"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                aria-label={t.nav.searchPlaceholder}
                className="w-full h-10 pl-4 pr-11 rounded-full bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-sm text-[#1E293B] dark:text-slate-100"
              />
              <button
                type="submit"
                aria-label={t.hero.searchButton}
                className="absolute right-1.5 w-7 h-7 rounded-full bg-[#E63946] text-white flex items-center justify-center cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                {t.pack.paperFormat}
              </span>
              <div
                role="group"
                aria-label={t.pack.paperFormat}
                className="flex items-center bg-[#FAF8F5] dark:bg-slate-800 rounded-full p-0.5 border border-[#E2E8F0] dark:border-slate-700 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onChangePaperSize('a4')}
                  className={`px-3 py-1 text-xs font-bold rounded-full cursor-pointer whitespace-nowrap ${
                    paperSize === 'a4'
                      ? 'bg-[#2A9D8F] text-white'
                      : 'text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  A4
                </button>
                <button
                  type="button"
                  onClick={() => onChangePaperSize('letter')}
                  className={`px-3 py-1 text-xs font-bold rounded-full cursor-pointer whitespace-nowrap ${
                    paperSize === 'letter'
                      ? 'bg-[#2A9D8F] text-white'
                      : 'text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  {t.pack.usLetter}
                </button>
              </div>
            </div>

            {/* Mobile Appearance Switcher (kept in drawer on < 640px to keep 375px header clutter-free) */}
            <div className="flex sm:hidden items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                Theme
              </span>
              <button
                type="button"
                onClick={onToggleTheme}
                className="h-8 px-3 rounded-full bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold text-[#1E293B] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#FFB703]" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>

            {/* Dedicated Free Printable Tools section for Mobile & Tablet (< 1024px) */}
            <div className="pt-1 border-t border-[#E2E8F0] dark:border-slate-800">
              <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] min-w-0">
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{TOOLS_MENU_HEADING[locale]}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(toolsHubPath);
                  }}
                  className="text-xs font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.sections.viewAll} →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  {
                    routeKey: 'tool-letter-tracing',
                    label: getTracingLocalePack(locale).ui.pageTitle,
                    path: getLetterTracingPath(locale),
                    icon: PenTool,
                  },
                  {
                    routeKey: 'tool-maze',
                    label: getMazeLocalePack(locale).ui.breadcrumbCurrent,
                    path: getMazeToolPath(locale),
                    icon: GitFork,
                  },
                  {
                    routeKey: 'tool-math',
                    label: getMathLocalePack(locale).ui.breadcrumbCurrent,
                    path: getMathToolPath(locale),
                    icon: Calculator,
                  },
                  {
                    routeKey: 'tool-lined-paper',
                    label: getLinedPaperLocalePack(locale).ui.breadcrumbCurrent,
                    path: getLinedPaperToolPath(locale),
                    icon: Ruler,
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  const isToolActive = activeRoute === tool.routeKey;
                  return (
                    <button
                      key={tool.path}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(tool.path);
                      }}
                      aria-current={isToolActive ? 'page' : undefined}
                      className={`min-w-0 min-h-[44px] px-2.5 sm:px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center gap-2 text-left cursor-pointer transition-colors ${
                        isToolActive
                          ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                          : 'bg-[#FAF8F5] dark:bg-slate-800 hover:bg-[#EFECE6] dark:hover:bg-slate-700 border-[#E2E8F0] dark:border-slate-700 text-[#0F1E36] dark:text-slate-100'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isToolActive ? 'text-white' : 'text-[#2A9D8F]'}`} />
                      <span className="truncate">{tool.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { label: t.nav.top, path: `/${locale}/top`, active: activeRoute === 'top', show: true },
                { label: t.nav.trending, path: `/${locale}/trending`, active: activeRoute === 'trending', show: true },
                { label: toolsLabel, path: toolsHubPath, active: isToolsRoute, show: true },
                { label: t.nav.guides, path: `/${locale}/guides`, active: activeRoute === 'guides' || activeRoute === 'guide', show: true },
                { label: t.nav.holidays, path: `/${locale}/category/holidays`, active: activeRoute === 'category:holidays', show: hasHolidays },
                { label: t.nav.worksheets, path: `/${locale}/category/worksheets`, active: activeRoute === 'category:worksheets', show: hasWorksheets },
                { label: t.nav.calendars, path: `/${locale}/category/calendars`, active: activeRoute === 'category:calendars', show: hasCalendars },
                { label: t.nav.forTeachers, path: `/${locale}/category/teachers`, active: activeRoute === 'category:teachers', show: hasTeachers },
              ]
                .filter((item) => item.show)
                .map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate(item.path);
                    }}
                    aria-current={item.active ? 'page' : undefined}
                    className={`min-w-0 min-h-[44px] px-3 py-2.5 rounded-xl text-sm font-bold text-left truncate cursor-pointer transition-colors ${
                      item.active
                        ? 'bg-[#0F1E36] text-white dark:bg-[#2A9D8F]'
                        : 'bg-[#FAF8F5] dark:bg-slate-800 hover:bg-[#EFECE6] dark:hover:bg-slate-700 text-[#1E293B] dark:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
            </div>

            {megaCategories.length > 0 && (
              <div className="pt-1 border-t border-[#E2E8F0] dark:border-slate-800">
                <div className="text-xs font-bold text-[#64748B] dark:text-slate-400 mb-2">
                  {t.sections.browseByTheme}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {megaCategories.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(`/${locale}/category/${item.id}`);
                      }}
                      className="min-w-0 px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946] text-xs font-bold text-[#1E293B] dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="text-[#64748B] dark:text-slate-400 tabular-nums shrink-0">
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-1">
              <PWAInstallButton variant="mobile-menu" t={t} />
            </div>
          </div>
        </>
      )}
    </>
  );
};
