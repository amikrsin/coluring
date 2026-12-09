import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  showHashPrefix?: boolean;
  onPageChange: (page: number) => void;
}

function buildPageList(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  currentPage,
  totalItems,
  pageSize,
  itemLabel = 'pages',
  showHashPrefix = false,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);
  const pageNumbers = buildPageList(safePage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 pt-6 border-t border-[#E2E8F0] dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <p className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
        Showing{' '}
        <span className="font-bold text-[#0F1E36] dark:text-white">
          {showHashPrefix ? `#${startIdx}–#${endIdx}` : `${startIdx}–${endIdx}`}
        </span>{' '}
        of{' '}
        <span className="font-bold text-[#0F1E36] dark:text-white">{totalItems}</span>{' '}
        {itemLabel}
        <span aria-hidden="true" className="mx-1.5 text-[#CBD5E1] dark:text-slate-700">
          ·
        </span>
        Page {safePage} of {totalPages}
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
          className="h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0F1E36] dark:hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-bold text-[#0F1E36] dark:text-slate-100 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {pageNumbers.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="w-8 h-10 flex items-center justify-center text-sm font-bold text-[#94A3B8]"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === safePage ? 'page' : undefined}
              aria-label={`Page ${entry}`}
              className={`min-w-[40px] h-10 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                entry === safePage
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#0F1E36] dark:hover:border-slate-500'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
          className="h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0F1E36] dark:hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-bold text-[#0F1E36] dark:text-slate-100 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
};
