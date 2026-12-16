import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Clock, Calendar, ArrowRight, X } from 'lucide-react';
import { BlogGuide, GUIDE_CATEGORIES } from '../data/guides-store';
import { GuideCategory, resolveGuideFeaturedImage } from '../utils/guide-covers';

interface GuidesListingViewProps {
  guides: BlogGuide[];
  initialCategory?: string;
  onOpenGuide: (slug: string) => void;
  onBackHome: () => void;
}

export const GuidesListingView: React.FC<GuidesListingViewProps> = ({
  guides,
  initialCategory = 'All',
  onOpenGuide,
  onBackHome,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | GuideCategory>(
    GUIDE_CATEGORIES.includes(initialCategory as GuideCategory)
      ? (initialCategory as GuideCategory)
      : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const publishedGuides = useMemo(
    () =>
      guides
        .filter((g) => g.status === 'Published')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [guides]
  );

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedGuides.filter((g) => {
      if (activeCategory !== 'All' && g.category !== activeCategory) return false;
      if (!q) return true;
      return `${g.title} ${g.excerpt} ${g.category} ${g.content}`
        .toLowerCase()
        .includes(q);
    });
  }, [publishedGuides, activeCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: publishedGuides.length };
    for (const cat of GUIDE_CATEGORIES) {
      map[cat] = publishedGuides.filter((g) => g.category === cat).length;
    }
    return map;
  }, [publishedGuides]);

  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-bold">
        <button
          type="button"
          onClick={onBackHome}
          className="text-[#2A9D8F] hover:underline cursor-pointer"
        >
          Home
        </button>
        <span className="text-slate-400">/</span>
        <span className="text-[#0F1E36] dark:text-white">Guides</span>
      </nav>

      {/* Editorial Hero Header */}
      <header className="rounded-3xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-6 sm:p-10 paper-card-shadow">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2A9D8F]/10 text-[#1F7A6F] dark:text-[#6FD8C8] text-xs font-extrabold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Clorzilla Editorial Guides</span>
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-tight">
            Coloring Tips, Printing Guides &amp; Creative Activity Ideas
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
            Practical, parent- and teacher-tested articles on A4 vs. US Letter home printing,
            fine-motor skill growth, crayon &amp; marker shading, and screen-free seasonal crafts—with
            free 300 DPI printable coloring sheets embedded inside every guide.
          </p>
        </div>

        {/* Filter Bar: Category Pills + Simple Search Input */}
        <div className="mt-7 pt-6 border-t border-[#E2E8F0] dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter guides by category"
            className="flex flex-wrap items-center gap-2"
          >
            {(['All', ...GUIDE_CATEGORIES] as const).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`h-9 px-3.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F1E36] text-white dark:bg-white dark:text-[#0F1E36] shadow-xs'
                      : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="text-[11px] opacity-70 tabular-nums">
                    {categoryCounts[cat] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides..."
              aria-label="Search guides"
              className="w-full h-10 pl-10 pr-9 rounded-full bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#1E293B] dark:text-slate-100 placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Guides Grid */}
      {filteredGuides.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-10 text-center">
          <p className="text-base font-extrabold text-[#0F1E36] dark:text-white">
            No matching guides found
          </p>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400">
            Try clearing your search term or selecting &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
            className="mt-4 h-9 px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-xs font-extrabold cursor-pointer"
          >
            Show All Guides
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGuides.map((guide) => {
            const coverSrc = resolveGuideFeaturedImage(
              guide.featuredImage,
              guide.title,
              guide.category,
              guide.excerpt,
              guide.slug
            );
            return (
              <article
                key={guide.id}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden paper-card-shadow hover:border-[#2A9D8F] transition-all flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenGuide(guide.slug)}
                  className="block relative aspect-[1200/630] bg-[#FAF8F5] dark:bg-slate-800 overflow-hidden cursor-pointer text-left"
                >
                  <img
                    src={coverSrc}
                    alt={guide.featuredImageAlt || guide.title}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0F1E36]/90 text-white text-[11px] font-extrabold backdrop-blur-xs">
                    {guide.category}
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {guide.publishedAt}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {guide.readingTimeMinutes} min read
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-lg font-extrabold text-[#0F1E36] dark:text-white leading-snug group-hover:text-[#E63946] transition-colors">
                      <button
                        type="button"
                        onClick={() => onOpenGuide(guide.slug)}
                        className="text-left cursor-pointer"
                      >
                        {guide.title}
                      </button>
                    </h2>

                    <p className="mt-2 text-sm text-[#475569] dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {guide.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                      {guide.author}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenGuide(guide.slug)}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E63946] hover:text-[#C82333] cursor-pointer"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};
