import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Trophy,
  BookOpen,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import { ColoringSheet, Locale, PaperSize } from '../types';
import { TranslationDictionary } from '../i18n/translations';
import { SheetCard } from './SheetCard';
import { PaginationBar } from './PaginationBar';
import { AdSlot } from './AdSlot';

const PAGE_SIZE = 24;

interface TopPagesViewProps {
  topSheets: ColoringSheet[];
  categoryLabels: Record<string, string>;
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  printSetIds: Set<string>;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
  onOpenSheet: (sheet: ColoringSheet) => void;
  onTogglePrintSet: (sheet: ColoringSheet) => void;
  onColorOnline: (sheet: ColoringSheet) => void;
}

const TOP_FAQS = [
  {
    q: 'How are the Top Printable Coloring Pages ranked on Clorzilla?',
    a: 'Rankings combine weekly PDF downloads, direct print actions, Color Online canvas sessions, and classroom Print Set additions. The chart refreshes regularly so parents and teachers always see the most reliable, crisp-outline designs first.',
  },
  {
    q: 'Can I print multiple top-rated pages together as a single PDF booklet?',
    a: 'Yes. Tap the red plus (+) button on any coloring card to add it to your Print Set tray, then open the tray to print all selected sheets in one batch or export them together at 300 DPI for US Letter or A4 paper.',
  },
  {
    q: 'Which paper weight works best for crayons versus washable markers?',
    a: 'Standard 20 lb (75–80 gsm) copy paper handles wax crayons and colored pencils cleanly. If kids are using washable felt-tip markers, gel pens, or watercolor brush pens, print on 28–32 lb (110–120 gsm) bright presentation paper or light 160 gsm matte cardstock to prevent ink bleed-through.',
  },
  {
    q: 'Are these top coloring pages free for schools, homeschoolers, and daycares?',
    a: 'Every printable sheet in our catalog is 100% free for personal home printing, classroom lesson plans, daycare stations, and homeschool folders with no account or login required.',
  },
];

const RELATED_GUIDES = [
  {
    slug: 'a4-vs-us-letter-printing-guide',
    kicker: 'Printing Guide · 5 min read',
    title: 'A4 vs US Letter Printing Guide: Perfect Margins & Crisp Outlines',
    summary: 'Stop cropped borders and wasted color ink with exact scale and paper GSM recommendations.',
  },
  {
    slug: 'coloring-benefits-for-kids-ages-3-to-8',
    kicker: 'Parenting & Kids · 5 min read',
    title: 'Coloring Benefits for Kids: Fine-Motor Skills, Focus & Pencil Grip',
    summary: 'How 15 minutes of structured daily coloring builds finger strength and school readiness.',
  },
  {
    slug: 'crayon-marker-pencil-blending-techniques',
    kicker: 'Coloring Tips · 6 min read',
    title: 'Color Blending & Shading Techniques with Crayons, Pencils & Markers',
    summary: 'Simple pressure-layering and highlight tricks anyone can try on printed 300 DPI sheets.',
  },
];

export const TopPagesView: React.FC<TopPagesViewProps> = ({
  topSheets,
  categoryLabels,
  locale,
  t,
  paperSize,
  printSetIds,
  onChangePaperSize,
  onNavigate,
  onOpenSheet,
  onTogglePrintSet,
  onColorOnline,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | ColoringSheet['difficulty']>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const gridTopRef = useRef<HTMLDivElement | null>(null);

  // Preserve original global rank (#1 .. #N) for every sheet even when filtered
  const rankedEntries = useMemo(
    () => topSheets.map((sheet, index) => ({ sheet, rank: index + 1 })),
    [topSheets]
  );

  // Populated categories with sheet counts
  const categoryStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of topSheets) {
      counts.set(s.category, (counts.get(s.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({
        id,
        label: categoryLabels[id] || id.charAt(0).toUpperCase() + id.slice(1),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [topSheets, categoryLabels]);

  const filteredEntries = useMemo(() => {
    return rankedEntries.filter(({ sheet }) => {
      if (selectedCategory !== 'all' && sheet.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'all' && sheet.difficulty !== selectedDifficulty) return false;
      return true;
    });
  }, [rankedEntries, selectedCategory, selectedDifficulty]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedDifficulty]);

  const paginatedEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, safePage]);

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    if (gridTopRef.current) {
      gridTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAnchorNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
      {/* 1. EDITORIAL HEADER SECTION */}
      <section className="bg-gradient-to-b from-[#FFFDF9] to-[#FAF8F5] dark:from-[#0F1E36] dark:to-[#0B1320] border-b border-[#E2E8F0] dark:border-slate-800">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-8 sm:pb-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#64748B] dark:text-slate-400"
          >
            <a
              href={`/${locale}/`}
              onClick={(e) => handleAnchorNav(e, `/${locale}/`)}
              className="hover:text-[#E63946] transition-colors"
            >
              Home
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
            <span aria-current="page" className="text-[#0F1E36] dark:text-white font-bold">
              {t.sections.top100}
            </span>
          </nav>

          <div className="max-w-4xl min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D97706] dark:text-[#FFB703]">
              <Trophy className="w-4 h-4" />
              <span>{t.nav.top}</span>
            </div>

            <h1 className="mt-1.5 text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-[1.14] text-balance break-words">
              {t.sections.top100} — Free 300 DPI Printable Coloring Pages
            </h1>

            <div className="mt-4 space-y-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed max-w-3xl">
              <p>
                {t.sections.top100Sub} Every sheet in this curated ranking is drawn with clean,
                high-contrast black linework on a bright white canvas so home inkjet and classroom
                laser printers deliver razor-sharp outlines without wasting color cartridges.
              </p>
              <p>
                Browse by topic or skill level below—from bold easy-to-color outlines tailored for
                preschoolers (ages 3–5) to balanced medium illustrations and intricate detailed art
                for older kids, teens, and adults. Each page opens cleanly for instant US Letter or
                A4 PDF download, batch printing via Print Set, or interactive browser coloring.
              </p>
            </div>

            {/* Clean Unboxed Metadata Strip + Paper Size Switch */}
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs sm:text-sm font-semibold text-[#475569] dark:text-slate-300 tabular-nums">
                <span className="font-extrabold text-[#0F1E36] dark:text-white">
                  {topSheets.length} Ranked Sheets
                </span>
                <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-slate-700">
                  ·
                </span>
                {PAGE_SIZE} Per Page
                <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-slate-700">
                  ·
                </span>
                300 DPI US Letter &amp; A4
                <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-slate-700">
                  ·
                </span>
                Free Personal &amp; Classroom Use
              </p>

              <div className="flex lg:hidden items-center gap-2">
                <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                  {t.pack.paperFormat}:
                </span>
                <div
                  role="group"
                  aria-label="Default PDF paper size"
                  className="inline-flex items-center rounded-lg bg-white dark:bg-slate-900 p-0.5 border border-[#CBD5E1] dark:border-slate-700"
                >
                  <button
                    type="button"
                    onClick={() => onChangePaperSize('letter')}
                    className={`px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      paperSize === 'letter'
                        ? 'bg-[#0F1E36] text-white'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                    }`}
                  >
                    {t.pack.usLetter}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePaperSize('a4')}
                    className={`px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      paperSize === 'a4'
                        ? 'bg-[#0F1E36] text-white'
                        : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                    }`}
                  >
                    A4
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN CONTENT BODY */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        {/* Interactive Category & Difficulty Filter Controls */}
        <div ref={gridTopRef} className="scroll-mt-24 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-slate-800 min-w-0">
            <div className="w-full lg:w-auto max-w-full min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                aria-pressed={selectedCategory === 'all'}
                className={`h-8 px-3 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  selectedCategory === 'all'
                    ? 'bg-[#0F1E36] text-white'
                    : 'bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#0F1E36]'
                }`}
              >
                All Categories ({topSheets.length})
              </button>
              {categoryStats.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={selectedCategory === cat.id}
                  className={`h-8 px-3 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    selectedCategory === cat.id
                      ? 'bg-[#E63946] text-white'
                      : 'bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#E63946]'
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              ))}
            </div>

            <div className="w-full lg:w-auto max-w-full min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 lg:shrink-0">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#64748B] dark:text-slate-400 mr-1 whitespace-nowrap shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Skill level:
              </span>
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'easy', label: t.card.easy },
                  { id: 'medium', label: t.card.medium },
                  { id: 'detailed', label: t.card.detailed },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setSelectedDifficulty(lvl.id)}
                  aria-pressed={selectedDifficulty === lvl.id}
                  className={`h-8 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedDifficulty === lvl.id
                      ? 'bg-[#2A9D8F] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:bg-[#FAF8F5] dark:hover:bg-slate-800'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Paginated Sheet Cards (strictly 24 per page for fast mobile CWV & clean AdSense layout) */}
          {paginatedEntries.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-center">
              <p className="text-base font-extrabold text-[#0F1E36] dark:text-white">
                No ranked sheets match this filter combination.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDifficulty('all');
                }}
                className="mt-4 h-10 px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-sm font-extrabold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
                {paginatedEntries.map(({ sheet, rank }, idx) => (
                  <SheetCard
                    key={sheet.id}
                    sheet={sheet}
                    locale={locale}
                    t={t}
                    paperSize={paperSize}
                    rank={rank}
                    priority={safePage === 1 && idx < 4}
                    inPrintSet={printSetIds.has(sheet.id)}
                    onOpenSheet={onOpenSheet}
                    onTogglePrintSet={onTogglePrintSet}
                    onColorOnline={onColorOnline}
                  />
                ))}
              </div>

              <PaginationBar
                currentPage={safePage}
                totalItems={filteredEntries.length}
                pageSize={PAGE_SIZE}
                itemLabel="ranked pages"
                showHashPrefix={selectedCategory === 'all' && selectedDifficulty === 'all'}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>

        {/* Clean AdSense Slot Between Paginated Grid and Editorial Guide */}
        <AdSlot slotId="top-after-grid" format="leaderboard" />

        {/* 3. SUBSTANTIAL EDITORIAL GUIDE & FAQ (Anti-Thin-Content Protection) */}
        <section className="pt-10 border-t border-[#E2E8F0] dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <article className="lg:col-span-7 space-y-5 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
              <BookOpen className="w-4 h-4" />
              <span>Curator&apos;s Guide &amp; Printing Tips</span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-tight text-balance">
              How to Choose &amp; Print Our Top-Rated Coloring Pages
            </h2>

            <div className="space-y-4 text-sm sm:text-[15px] text-[#334155] dark:text-slate-300 leading-relaxed">
              <p>
                Finding the right printable coloring page makes a noticeable difference in how long
                children stay focused and how enjoyable a quiet art session feels. Our Top
                Printable chart highlights the designs families, elementary teachers, and hobby
                colorists return to week after week—not just because of cute subjects, but because
                each illustration balances clear negative space with clean, closed linework.
              </p>
              <p>
                <strong>Match Line Weight to Age Group:</strong> For toddlers and preschoolers
                (ages 3–5), start with the <em>Easy</em> filter above. Wide shapes and bold dark
                outlines reduce frustration while little hands practice grip strength with jumbo
                crayons. Elementary learners (ages 6–9) thrive on <em>Medium</em> pages featuring
                dinosaurs, vehicles, animals, and seasonal scenes where they can experiment with
                background details and two-tone shading. Older students and adults looking for
                screen-free relaxation can switch to <em>Detailed</em> botanicals and mandalas
                designed for fine-tipped colored pencils and gel pens.
              </p>
              <p>
                <strong>Get Crisp 300 DPI Prints Every Time:</strong> Before downloading, toggle
                between <strong>US Letter (8.5 × 11 in)</strong> and{' '}
                <strong>A4 (210 × 297 mm)</strong> at the top of this page so margins match your
                printer tray exactly. In your printer dialog, select{' '}
                <em>Black &amp; White / Grayscale</em> mode to keep outlines jet-black without
                draining tri-color ink, and keep scaling at <em>Actual Size (100%)</em> or{' '}
                <em>Fit to Printable Area</em>. Want to test color combinations first? Tap{' '}
                <strong>Color Online</strong> on any sheet to try palettes with our background-lock
                paint bucket and textured brushes before printing your final sheet.
              </p>
            </div>
          </article>

          <aside className="lg:col-span-5 space-y-4">
            <h3 className="text-xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
              Frequently Asked Questions
            </h3>
            <div className="space-y-2.5">
              {TOP_FAQS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[#0F1E36] dark:text-white leading-snug">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#E63946]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </section>

        {/* 4. INTERNAL LINKS TO EDITORIAL GUIDES */}
        <section className="pt-8 border-t border-[#E2E8F0] dark:border-slate-800">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                Helpful Printing &amp; Coloring Guides
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                Original step-by-step articles from the Clorzilla Editorial Team.
              </p>
            </div>
            <a
              href={`/${locale}/guides`}
              onClick={(e) => handleAnchorNav(e, `/${locale}/guides`)}
              className="text-sm font-extrabold text-[#E63946] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Read all guides</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {RELATED_GUIDES.map((guide) => (
              <a
                key={guide.slug}
                href={`/${locale}/guides/${guide.slug}`}
                onClick={(e) => handleAnchorNav(e, `/${locale}/guides/${guide.slug}`)}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 hover:border-[#2A9D8F] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-[#2A9D8F] dark:text-[#6FD8C8]">
                    {guide.kicker}
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors leading-snug">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    {guide.summary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 group-hover:text-[#E63946]">
                  Read guide
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
