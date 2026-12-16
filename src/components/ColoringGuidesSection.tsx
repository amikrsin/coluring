import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { BlogGuide } from '../data/guides-store';
import { resolveGuideFeaturedImage } from '../utils/guide-covers';

interface ColoringGuidesSectionProps {
  guides: BlogGuide[];
  locale?: string;
  onOpenGuide: (slug: string) => void;
  onViewAllGuides: () => void;
}

export const ColoringGuidesSection: React.FC<ColoringGuidesSectionProps> = ({
  guides,
  locale = 'en',
  onOpenGuide,
  onViewAllGuides,
}) => {
  const published = guides.filter((g) => g.status === 'Published');
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(published.length > 1);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft < maxScroll - 4);

    const cards = Array.from(el.children) as HTMLElement[];
    if (cards.length === 0) return;

    // Find the card whose left edge is closest to the current scrollLeft
    let closestIdx = 0;
    let smallestDelta = Infinity;
    for (let i = 0; i < cards.length; i++) {
      const delta = Math.abs(cards[i].offsetLeft - el.scrollLeft);
      if (delta < smallestDelta) {
        smallestDelta = delta;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = trackRef.current;
    if (!el) return;

    const handleResize = () => syncScrollState();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncScrollState());
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [published.length, syncScrollState]);

  const scrollToSlide = useCallback((index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    const targetCard = cards[clamped];
    if (!targetCard) return;

    el.scrollTo({
      left: targetCard.offsetLeft,
      behavior: 'smooth',
    });
    setActiveIndex(clamped);
  }, []);

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      const el = trackRef.current;
      if (!el) return;
      const cards = Array.from(el.children) as HTMLElement[];
      if (cards.length <= 1) return;

      const cardStride =
        cards.length > 1
          ? Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft)
          : el.clientWidth;
      const nextLeft = Math.max(
        0,
        Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + direction * cardStride)
      );
      el.scrollTo({ left: nextLeft, behavior: 'smooth' });
    },
    []
  );

  const handleGuideLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpenGuide(slug);
  };

  if (published.length === 0) return null;

  return (
    <section
      id="coloring-guides"
      aria-labelledby="coloring-guides-heading"
      className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-8"
    >
      {/* Section Header + Desktop Circular Arrow Controls next to Browse All Guides */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2A9D8F] dark:text-[#6FD8C8] mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Coloring &amp; Printing Guides ({published.length} Articles)</span>
          </span>
          <h2
            id="coloring-guides-heading"
            className="text-2xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight"
          >
            Tips for Parents, Teachers &amp; Young Artists
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1 max-w-2xl">
            Original guides on A4 vs. US Letter home printing, fine-motor skill growth, crayon
            blending, and seasonal kids&apos; crafts—with printable sheets embedded inside.
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <a
            href={`/${locale}/guides`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onViewAllGuides();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse All {published.length} Guides</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          {/* Desktop Slider Arrow Controls (md: and above) */}
          {published.length > 3 && (
            <div className="hidden md:inline-flex items-center gap-1.5 pl-2 border-l border-[#E2E8F0] dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                disabled={!canScrollPrev}
                aria-label="Previous guides"
                className="w-9 h-9 rounded-full border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F1E36] dark:text-slate-100 hover:border-[#0F1E36] hover:bg-[#0F1E36] hover:text-white dark:hover:border-[#2A9D8F] dark:hover:bg-[#2A9D8F] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={!canScrollNext}
                aria-label="Next guides"
                className="w-9 h-9 rounded-full border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F1E36] dark:text-slate-100 hover:border-[#0F1E36] hover:bg-[#0F1E36] hover:text-white dark:hover:border-[#2A9D8F] dark:hover:bg-[#2A9D8F] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SEO-Safe Horizontal Scroll-Snap Slider Track (all guide cards remain mounted in DOM) */}
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Coloring and printing guides slider"
        onScroll={syncScrollState}
        className="flex items-stretch overflow-x-auto snap-x snap-mandatory gap-3 md:gap-5 pb-2 scroll-smooth no-scrollbar"
      >
        {published.map((guide) => {
          const coverSrc = resolveGuideFeaturedImage(
            guide.featuredImage,
            guide.title,
            guide.category,
            guide.excerpt,
            guide.slug
          );
          const guideHref = `/${locale}/guides/${guide.slug}`;

          return (
            <article
              key={guide.id}
              className="group w-[82%] max-w-[320px] md:w-[calc((100%-40px)/3)] md:max-w-none shrink-0 snap-start bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden paper-card-shadow hover:border-[#2A9D8F] transition-all flex flex-col justify-between"
            >
              <div>
                <a
                  href={guideHref}
                  onClick={(e) => handleGuideLinkClick(e, guide.slug)}
                  aria-label={`Read guide: ${guide.title}`}
                  className="block relative aspect-video bg-[#FAF8F5] dark:bg-slate-800 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E63946]"
                >
                  <img
                    src={coverSrc}
                    alt={guide.featuredImageAlt || guide.title}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0F1E36]/90 text-white text-[10px] font-extrabold backdrop-blur-xs shadow-xs">
                    {guide.category}
                  </span>
                </a>

                <div className="p-4 pb-3">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3 shrink-0" />
                      {guide.publishedAt}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" />
                      {guide.readingTimeMinutes} min
                    </span>
                  </div>

                  <h3 className="mt-2 text-[15px] sm:text-base font-extrabold text-[#0F1E36] dark:text-white leading-snug line-clamp-2 min-h-[2.5em] group-hover:text-[#E63946] transition-colors">
                    <a
                      href={guideHref}
                      onClick={(e) => handleGuideLinkClick(e, guide.slug)}
                      className="focus-visible:outline-none focus-visible:underline"
                    >
                      {guide.title}
                    </a>
                  </h3>

                  <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {guide.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-3 border-t border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                  {guide.author}
                </span>
                <a
                  href={guideHref}
                  onClick={(e) => handleGuideLinkClick(e, guide.slug)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E63946] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Read</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Slide Pagination Dots */}
      {published.length > 1 && (
        <div
          role="tablist"
          aria-label="Guide slides"
          className="mt-4 flex items-center justify-center gap-1.5"
        >
          {published.map((guide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={guide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Jump to guide ${idx + 1}: ${guide.title}`}
                onClick={() => scrollToSlide(idx)}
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
    </section>
  );
};
