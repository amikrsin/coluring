import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  List,
  Palette,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BlogGuide } from '../data/guides-store';
import { ColoringSheet, Locale, PaperSize } from '../types';
import { resolveGuideFeaturedImage } from '../utils/guide-covers';
import {
  GuideMarkdownRenderer,
  extractMarkdownToc,
} from '../utils/guide-markdown';

interface GuideArticleViewProps {
  guide: BlogGuide;
  allGuides: BlogGuide[];
  sheets: ColoringSheet[];
  locale: Locale;
  paperSize: PaperSize;
  onNavigate: (path: string) => void;
  onOpenGuidesList: (category?: string) => void;
  onOpenGuide: (slug: string) => void;
  onOpenSheet: (sheet: ColoringSheet) => void;
  onColorOnline: (sheet: ColoringSheet) => void;
}

export const GuideArticleView: React.FC<GuideArticleViewProps> = ({
  guide,
  allGuides,
  sheets,
  locale,
  paperSize,
  onNavigate,
  onOpenGuidesList,
  onOpenGuide,
  onOpenSheet,
  onColorOnline,
}) => {
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toc = useMemo(() => extractMarkdownToc(guide.content), [guide.content]);

  const featuredImgSrc = useMemo(
    () =>
      resolveGuideFeaturedImage(
        guide.featuredImage,
        guide.title,
        guide.category,
        guide.excerpt,
        guide.slug
      ),
    [guide.featuredImage, guide.title, guide.category, guide.excerpt, guide.slug]
  );

  // Pick 3 related published guides (same category prioritized first)
  const relatedGuides = useMemo(() => {
    const others = allGuides.filter(
      (g) => g.status === 'Published' && g.slug !== guide.slug
    );
    const sameCat = others.filter((g) => g.category === guide.category);
    const diffCat = others.filter((g) => g.category !== guide.category);
    return [...sameCat, ...diffCat].slice(0, 3);
  }, [allGuides, guide.slug, guide.category]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMobileTocOpen(false);
    }
  };

  return (
    <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Clean Breadcrumbs: Home > Guides > [Category] > [Title] */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B] dark:text-slate-400"
      >
        <button
          type="button"
          onClick={() => onNavigate(`/${locale}/`)}
          className="text-[#2A9D8F] hover:underline cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onOpenGuidesList()}
          className="text-[#2A9D8F] hover:underline cursor-pointer"
        >
          Guides
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onOpenGuidesList(guide.category)}
          className="text-[#2A9D8F] hover:underline cursor-pointer"
        >
          {guide.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#0F1E36] dark:text-white truncate max-w-[260px] sm:max-w-md">
          {guide.title}
        </span>
      </nav>

      {/* Main Content + Desktop Sticky TOC Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Primary Readable Article Column (max-w-780px) */}
        <article className="lg:col-span-8 max-w-[780px] w-full bg-white dark:bg-slate-900 rounded-3xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden paper-card-shadow">
          {/* Featured Image Banner */}
          <div className="aspect-[1200/630] bg-[#FAF8F5] dark:bg-slate-800 border-b border-[#E2E8F0] dark:border-slate-800 overflow-hidden">
            <img
              src={featuredImgSrc}
              alt={guide.featuredImageAlt || guide.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10">
            {/* Article Header & E-E-A-T Trust Signals */}
            <header className="pb-6 border-b border-[#E2E8F0] dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold mb-3.5">
                <button
                  type="button"
                  onClick={() => onOpenGuidesList(guide.category)}
                  className="px-3 py-1 rounded-full bg-[#2A9D8F]/10 text-[#1F7A6F] dark:text-[#6FD8C8] hover:bg-[#2A9D8F]/20 transition-colors cursor-pointer"
                >
                  {guide.category}
                </button>
                {guide.status === 'Draft' && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                    Draft Preview
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-[1.18]">
                {guide.title}
              </h1>

              <p className="mt-3.5 text-base sm:text-lg text-[#475569] dark:text-slate-300 leading-relaxed">
                {guide.excerpt}
              </p>

              {/* Metadata Row */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-[#64748B] dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-[#0F1E36] dark:text-slate-200 font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#2A9D8F]" />
                  <span>{guide.author}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Published {guide.publishedAt}</span>
                </span>
                {guide.updatedAt && guide.updatedAt !== guide.publishedAt && (
                  <span className="inline-flex items-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Updated {guide.updatedAt}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{guide.readingTimeMinutes} min read</span>
                </span>
              </div>
            </header>

            {/* Mobile / Tablet Collapsible Table of Contents */}
            {toc.length > 0 && (
              <div className="lg:hidden mt-6 rounded-2xl bg-[#FAF8F5] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileTocOpen((v) => !v)}
                  aria-expanded={mobileTocOpen}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#0F1E36] dark:text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <List className="w-4 h-4 text-[#2A9D8F]" />
                    <span>Table of Contents ({toc.length})</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileTocOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileTocOpen && (
                  <nav aria-label="Table of contents" className="px-4 pb-4 space-y-1.5">
                    {toc.map((heading) => (
                      <button
                        key={heading.id}
                        type="button"
                        onClick={() => scrollToHeading(heading.id)}
                        className={`block w-full text-left text-xs font-bold hover:text-[#E63946] transition-colors cursor-pointer ${
                          heading.level === 3
                            ? 'pl-4 text-[#64748B] dark:text-slate-400'
                            : 'text-[#1E293B] dark:text-slate-200'
                        }`}
                      >
                        {heading.text}
                      </button>
                    ))}
                  </nav>
                )}
              </div>
            )}

            {/* Main Markdown Prose + Embedded Interactive Coloring Cards */}
            <div className="mt-6">
              <GuideMarkdownRenderer
                markdown={guide.content}
                sheets={sheets}
                locale={locale}
                paperSize={paperSize}
                onColorOnline={onColorOnline}
                onOpenSheet={onOpenSheet}
                onNavigate={onNavigate}
              />
            </div>

            {/* Optional FAQ Accordion (powers automatic FAQPage JSON-LD) */}
            {guide.faqs && guide.faqs.length > 0 && (
              <section
                aria-labelledby="guide-faq-heading"
                className="mt-10 pt-8 border-t border-[#E2E8F0] dark:border-slate-800"
              >
                <h2
                  id="guide-faq-heading"
                  className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white mb-4"
                >
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {guide.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-[#FAF8F5] dark:bg-slate-800/50 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <span className="text-sm sm:text-base font-extrabold text-[#0F1E36] dark:text-white">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-4 text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Compact E-E-A-T Author Box */}
            <aside
              aria-label="About the author"
              className="mt-10 p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0F1E36] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Palette className="w-6 h-6 text-[#FFB703]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                    {guide.author}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#2A9D8F]/15 text-[#1F7A6F] dark:text-[#6FD8C8] text-[10px] font-extrabold uppercase tracking-wider">
                    Verified Publisher
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  Clorzilla’s illustrators, parents, and early-learning educators create free 300
                  DPI printable coloring pages, US Letter &amp; A4 worksheets, and practical art
                  guides designed for joyful screen-free creativity at home and in the classroom.
                </p>
              </div>
            </aside>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onOpenGuidesList()}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] hover:text-[#E63946] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to All Coloring &amp; Printing Guides</span>
              </button>
            </div>
          </div>
        </article>

        {/* Desktop Sticky Table of Contents Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-24 space-y-5">
          {toc.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 paper-card-shadow">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F1E36] dark:text-white pb-3 border-b border-[#E2E8F0] dark:border-slate-800">
                <List className="w-4 h-4 text-[#2A9D8F]" />
                <span>On This Page</span>
              </div>
              <nav aria-label="Table of contents" className="mt-3 space-y-2">
                {toc.map((heading) => (
                  <button
                    key={heading.id}
                    type="button"
                    onClick={() => scrollToHeading(heading.id)}
                    className={`block w-full text-left text-xs leading-snug hover:text-[#E63946] transition-colors cursor-pointer ${
                      heading.level === 3
                        ? 'pl-3.5 border-l-2 border-[#E2E8F0] dark:border-slate-700 font-semibold text-[#64748B] dark:text-slate-400'
                        : 'font-bold text-[#1E293B] dark:text-slate-200'
                    }`}
                  >
                    {heading.text}
                  </button>
                ))}
              </nav>
            </div>
          )}

          {/* Quick Printable CTA Card */}
          <div className="rounded-2xl bg-[#0F1E36] text-white p-5 shadow-md">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFB703]">
              100% Free · 300 DPI PDF
            </span>
            <h3 className="mt-1.5 text-base font-extrabold leading-snug">
              Ready to Print or Color Online?
            </h3>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              Browse crisp US Letter and A4 coloring pages—or test colors directly in your browser
              with Crayon, Marker, and Magic Brush tools.
            </p>
            <button
              type="button"
              onClick={() => onNavigate(`/${locale}/top`)}
              className="mt-4 w-full h-10 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore Popular Coloring Pages</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>

      {/* Related Guides Section (3 Cards) */}
      {relatedGuides.length > 0 && (
        <section aria-labelledby="related-guides-heading" className="mt-14">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2
              id="related-guides-heading"
              className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight"
            >
              Related Guides
            </h2>
            <button
              type="button"
              onClick={() => onOpenGuidesList()}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#E63946] hover:underline cursor-pointer"
            >
              <span>All Guides</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedGuides.map((item) => {
              const cover = resolveGuideFeaturedImage(
                item.featuredImage,
                item.title,
                item.category,
                item.excerpt,
                item.slug
              );
              return (
                <article
                  key={item.id}
                  className="group bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden paper-card-shadow hover:border-[#2A9D8F] transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onOpenGuide(item.slug)}
                    className="block aspect-[1200/630] bg-[#FAF8F5] dark:bg-slate-800 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={cover}
                      alt={item.featuredImageAlt || item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </button>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-[#2A9D8F] dark:text-[#6FD8C8]">{item.category}</span>
                        <span className="text-[#64748B] dark:text-slate-400">
                          {item.readingTimeMinutes} min read
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm sm:text-base font-extrabold text-[#0F1E36] dark:text-white leading-snug group-hover:text-[#E63946] transition-colors">
                        <button
                          type="button"
                          onClick={() => onOpenGuide(item.slug)}
                          className="text-left cursor-pointer"
                        >
                          {item.title}
                        </button>
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenGuide(item.slug)}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#E63946] cursor-pointer"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
};
