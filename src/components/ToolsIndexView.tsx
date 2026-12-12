import React from 'react';
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  GitFork,
  PenTool,
  Ruler,
} from 'lucide-react';
import { Locale } from '../types';
import { getLetterTracingPath, getTracingLocalePack } from '../data/letter-tracing-i18n';
import { getMazeLocalePack, getMazeToolPath } from '../data/maze-i18n';
import { getMathLocalePack, getMathToolPath } from '../data/math-i18n';
import { getLinedPaperLocalePack, getLinedPaperToolPath } from '../data/lined-paper-i18n';
import { getToolsIndexLocalePack } from '../data/tools-index-i18n';

interface ToolsIndexViewProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

export const ToolsIndexView: React.FC<ToolsIndexViewProps> = ({ locale, onNavigate }) => {
  const indexPack = getToolsIndexLocalePack(locale);
  const tracingPack = getTracingLocalePack(locale);
  const mazePack = getMazeLocalePack(locale);
  const mathPack = getMathLocalePack(locale);
  const linedPack = getLinedPaperLocalePack(locale);

  const tools = [
    {
      id: 'letter-tracing',
      title: tracingPack.ui.pageTitle,
      description: tracingPack.ui.pageSubtitle,
      highlights: indexPack.highlights.letterTracing,
      path: getLetterTracingPath(locale),
      icon: PenTool,
      accentBg: 'bg-[#2A9D8F]/12 dark:bg-[#2A9D8F]/20',
      accentText: 'text-[#2A9D8F] dark:text-[#6FD8C8]',
      hoverBorder: 'hover:border-[#2A9D8F]',
    },
    {
      id: 'math-worksheet',
      title: mathPack.ui.breadcrumbCurrent,
      description: mathPack.ui.subtitle,
      highlights: indexPack.highlights.math,
      path: getMathToolPath(locale),
      icon: Calculator,
      accentBg: 'bg-[#FFB703]/18 dark:bg-[#FFB703]/20',
      accentText: 'text-[#B45309] dark:text-[#FFB703]',
      hoverBorder: 'hover:border-[#FFB703]',
    },
    {
      id: 'maze',
      title: mazePack.ui.breadcrumbCurrent,
      description: mazePack.ui.subtitle,
      highlights: indexPack.highlights.maze,
      path: getMazeToolPath(locale),
      icon: GitFork,
      accentBg: 'bg-[#E63946]/12 dark:bg-[#E63946]/20',
      accentText: 'text-[#E63946] dark:text-[#FF7582]',
      hoverBorder: 'hover:border-[#E63946]',
    },
    {
      id: 'lined-paper',
      title: linedPack.ui.breadcrumbCurrent,
      description: linedPack.ui.subtitle,
      highlights: indexPack.highlights.linedPaper,
      path: getLinedPaperToolPath(locale),
      icon: Ruler,
      accentBg: 'bg-[#0F1E36]/10 dark:bg-sky-500/20',
      accentText: 'text-[#0F1E36] dark:text-sky-300',
      hoverBorder: 'hover:border-[#0F1E36] dark:hover:border-sky-400',
    },
  ];

  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-4"
      >
        <button
          type="button"
          onClick={() => onNavigate(`/${locale}/`)}
          className="hover:text-[#E63946] transition-colors cursor-pointer"
        >
          {tracingPack.ui.home}
        </button>
        <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
        <span className="text-[#0F1E36] dark:text-slate-200 font-bold">
          {tracingPack.ui.tools}
        </span>
      </nav>

      {/* Header */}
      <div className="max-w-3xl mb-8 sm:mb-10">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#2A9D8F] dark:text-[#6FD8C8]">
          {indexPack.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
          {indexPack.heading}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
          {indexPack.subtitle}
        </p>
      </div>

      {/* 4-Tool Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <a
              key={tool.id}
              href={tool.path}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate(tool.path);
              }}
              className={`group rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 ${tool.hoverBorder} p-6 sm:p-7 paper-card-shadow transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-5`}
            >
              <div>
                <div className="flex items-start gap-4">
                  <span
                    className={`w-12 h-12 rounded-2xl ${tool.accentBg} ${tool.accentText} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-6 h-6" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors leading-snug">
                      {tool.title}
                    </h2>
                    <p className="mt-1 text-xs font-bold text-[#64748B] dark:text-slate-400">
                      {tool.highlights}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                  300 DPI PDF · PNG · Print
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#E63946]">
                  <span>{indexPack.launchCta}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </main>
  );
};
