import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  TrendingUp,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { Locale, PackWithSheets } from '../types';
import { TranslationDictionary } from '../i18n/translations';
import { PackCard } from './PackCard';
import { PaginationBar } from './PaginationBar';
import { AdSlot } from './AdSlot';

const PACKS_PER_PAGE = 12;

interface TrendingPagesViewProps {
  trendingPacks: PackWithSheets[];
  locale: Locale;
  t: TranslationDictionary;
  onNavigate: (path: string) => void;
}

const TRENDING_FAQS = [
  {
    q: 'Why do certain coloring packs trend each week?',
    a: 'Classroom curriculum units, upcoming holidays, rainy-weekend crafts, and seasonal science themes drive big spikes in prints. Our Trending chart surfaces packs that families and teachers are printing together right now.',
  },
  {
    q: 'What is included inside each Clorzilla coloring pack?',
    a: 'Every themed pack groups coordinated 300 DPI printable coloring sheets so you can open individual pages, color them online in your browser, or bundle the whole collection into a single US Letter or A4 PDF.',
  },
  {
    q: 'How can teachers use trending packs for low-prep stations?',
    a: 'Open any trending pack, print a balanced mix of Easy and Medium sheets on 80–120 gsm paper, and place them at morning-work or indoor-recess tables alongside crayons and vocabulary prompts.',
  },
];

const SEASONAL_GUIDES = [
  {
    slug: 'rainy-day-coloring-activity-pack-kids',
    kicker: 'Parenting & Kids · 5 min read',
    title: 'Build a Screen-Free Rainy Day & Travel Coloring Pack in 5 Minutes',
    summary: 'How to mix easy warmups, tracing pages, and story prompts into one ready-to-go folder.',
  },
  {
    slug: 'ink-saving-classroom-printing-checklist',
    kicker: 'Printing Guides · 5 min read',
    title: 'Ink-Saving Classroom Printing Checklist for Teachers & Homeschoolers',
    summary: 'Practical grayscale, duplex, and dry-erase pocket tips to stretch every toner cartridge.',
  },
  {
    slug: 'christmas-coloring-pages-gift-tags-cards',
    kicker: 'Seasonal Activities · 5 min read',
    title: 'Holiday Crafting with Coloring Pages: Cards, Gift Tags & Ornaments',
    summary: 'Turn finished seasonal printables into handmade keepsakes and table decorations.',
  },
];

export const TrendingPagesView: React.FC<TrendingPagesViewProps> = ({
  trendingPacks,
  locale,
  t,
  onNavigate,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const gridTopRef = useRef<HTMLDivElement | null>(null);

  const totalPages = Math.max(1, Math.ceil(trendingPacks.length / PACKS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const visiblePacks = useMemo(() => {
    const start = (safePage - 1) * PACKS_PER_PAGE;
    return trendingPacks.slice(start, start + PACKS_PER_PAGE);
  }, [trendingPacks, safePage]);

  const totalSheetsAcrossPacks = useMemo(
    () => trendingPacks.reduce((sum, pack) => sum + pack.sheets.length, 0),
    [trendingPacks]
  );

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
      {/* 1. EDITORIAL HEADER */}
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
              {t.sections.trendingThisWeek}
            </span>
          </nav>

          <div className="max-w-4xl min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16A34A] dark:text-[#4ADE80]">
              <TrendingUp className="w-4 h-4" />
              <span>{t.nav.trending}</span>
            </div>

            <h1 className="mt-1.5 text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-[1.14] text-balance break-words">
              {t.sections.trendingThisWeek} — Curated Printable Coloring Packs
            </h1>

            <div className="mt-4 space-y-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed max-w-3xl">
              <p>
                {t.sections.trendingSub} Rather than hunting for individual sheets one by one,
                every collection below gathers matching line-art pages around a single theme so
                families, classroom teachers, and homeschoolers can prepare an entire week of
                screen-free creative activities in under a minute.
              </p>
              <p>
                Open any pack to inspect every sheet at full preview resolution, color interactively
                in your browser with our Paint Bucket and textured Brush tools, or export a unified
                300 DPI PDF booklet sized cleanly for both US Letter and A4 paper trays.
              </p>
            </div>

            <p className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-slate-800 text-xs sm:text-sm font-semibold text-[#475569] dark:text-slate-300 tabular-nums">
              <span className="font-extrabold text-[#0F1E36] dark:text-white">
                {trendingPacks.length} Trending Packs
              </span>
              <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-slate-700">
                ·
              </span>
              {totalSheetsAcrossPacks} Coordinated Sheets
              <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-slate-700">
                ·
              </span>
              300 DPI Print Ready
              <span aria-hidden="true" className="mx-2 text-[#CBD5E1] dark:text-slate-700">
                ·
              </span>
              No Sign-Up Required
            </p>
          </div>
        </div>
      </section>

      {/* 2. PAGINATED TRENDING PACKS GRID */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        <div ref={gridTopRef} className="scroll-mt-24">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
            {visiblePacks.map((pack, idx) => (
              <PackCard
                key={pack.slug}
                pack={pack}
                locale={locale}
                t={t}
                priority={safePage === 1 && idx < 4}
                showGrowthBadge
                onOpenPack={(slug) => onNavigate(`/${locale}/coloring-pages/${slug}`)}
              />
            ))}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalItems={trendingPacks.length}
            pageSize={PACKS_PER_PAGE}
            itemLabel="trending packs"
            onPageChange={handlePageChange}
          />
        </div>

        <AdSlot slotId="trending-after-grid" format="leaderboard" />

        {/* 3. SUBSTANTIAL EDITORIAL GUIDE & FAQ */}
        <section className="pt-10 border-t border-[#E2E8F0] dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <article className="lg:col-span-7 space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
              <BookOpen className="w-4 h-4" />
              <span>Activity Planning Notes</span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-tight text-balance">
              How to Build a Balanced Weekly Coloring &amp; Craft Folder
            </h2>

            <div className="space-y-4 text-sm sm:text-[15px] text-[#334155] dark:text-slate-300 leading-relaxed">
              <p>
                Themed coloring packs work especially well when children can move from quick
                confidence-building pages to slightly richer scenes over several days. Start a
                folder with one bold, open-shape page for a 10-minute warmup, follow with two
                storytelling scenes where kids can add clouds, grass, or speech bubbles in the
                margins, and finish with a detailed pattern or seasonal keepsake page.
              </p>
              <p>
                For classrooms and homeschool co-ops, pairing a trending coloring collection with
                a short read-aloud or vocabulary card turns quiet table time into an engaging
                multi-sensory lesson. Print single-sided on 80–120 gsm matte stock so finished art
                can be stapled into a take-home mini-booklet or hung cleanly on a hallway display
                without marker bleed showing on the reverse page.
              </p>
            </div>
          </article>

          <aside className="lg:col-span-5 space-y-4">
            <h3 className="text-xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
              Trending Packs FAQ
            </h3>
            <div className="space-y-2.5">
              {TRENDING_FAQS.map((faq, idx) => {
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

        {/* 4. INTERNAL LINKS TO SEASONAL & CLASSROOM GUIDES */}
        <section className="pt-8 border-t border-[#E2E8F0] dark:border-slate-800">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                Related Activity &amp; Printing Guides
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                Make the most of seasonal and classroom printable packs.
              </p>
            </div>
            <a
              href={`/${locale}/guides`}
              onClick={(e) => handleAnchorNav(e, `/${locale}/guides`)}
              className="text-sm font-extrabold text-[#E63946] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>All guides</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SEASONAL_GUIDES.map((guide) => (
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
