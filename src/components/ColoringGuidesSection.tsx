import React from 'react';
import { ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { BlogGuide } from '../data/guides-store';
import { resolveGuideFeaturedImage } from '../utils/guide-covers';

interface ColoringGuidesSectionProps {
  guides: BlogGuide[];
  onOpenGuide: (slug: string) => void;
  onViewAllGuides: () => void;
}

export const ColoringGuidesSection: React.FC<ColoringGuidesSectionProps> = ({
  guides,
  onOpenGuide,
  onViewAllGuides,
}) => {
  const published = guides.filter((g) => g.status === 'Published');
  const featured = published.slice(0, 4);

  if (featured.length === 0) return null;

  return (
    <section
      id="coloring-guides"
      aria-labelledby="coloring-guides-heading"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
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

        <button
          type="button"
          onClick={onViewAllGuides}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Browse All {published.length} Guides</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {featured.map((guide) => {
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
                className="block relative aspect-[1200/630] bg-[#FAF8F5] dark:bg-slate-800 overflow-hidden cursor-pointer"
              >
                <img
                  src={coverSrc}
                  alt={guide.featuredImageAlt || guide.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0F1E36]/90 text-white text-[10px] font-extrabold">
                  {guide.category}
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {guide.publishedAt}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {guide.readingTimeMinutes} min
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-extrabold text-[#0F1E36] dark:text-white leading-snug group-hover:text-[#E63946] transition-colors">
                    <button
                      type="button"
                      onClick={() => onOpenGuide(guide.slug)}
                      className="text-left cursor-pointer"
                    >
                      {guide.title}
                    </button>
                  </h3>

                  <p className="mt-2 text-xs text-[#475569] dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {guide.excerpt}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                    {guide.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenGuide(guide.slug)}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E63946] cursor-pointer shrink-0"
                  >
                    <span>Read</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
