import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  Eye,
  SlidersHorizontal,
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

/**
 * 1) Mini Worksheet Preview: Letter Tracing ("Aa Bb Cc" on primary 3-line handwriting guides)
 */
const LetterTracingPreview: React.FC = () => (
  <svg
    viewBox="0 0 320 180"
    className="w-full h-full"
    role="img"
    aria-hidden="true"
  >
    {/* Subtle back sheet for paper depth */}
    <rect x="44" y="14" width="238" height="156" rx="6" fill="#E2E8F0" opacity="0.6" />
    {/* Crisp white worksheet sheet */}
    <rect x="38" y="10" width="240" height="158" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

    {/* Sheet Header */}
    <text x="52" y="27" fontSize="8.5" fontWeight="700" fill="#64748B" fontFamily="system-ui, sans-serif">
      Name:
    </text>
    <line x1="82" y1="28" x2="176" y2="28" stroke="#CBD5E1" strokeWidth="1" />
    <text x="220" y="27" fontSize="7.5" fontWeight="700" fill="#2A9D8F" fontFamily="system-ui, sans-serif">
      A–Z TRACING
    </text>

    {/* Row 1: Primary 3-line handwriting guides */}
    <g transform="translate(0, 42)">
      <line x1="50" y1="0" x2="266" y2="0" stroke="#93C5FD" strokeWidth="1" />
      <line x1="50" y1="18" x2="266" y2="18" stroke="#F87171" strokeWidth="1" strokeDasharray="3.5 3" />
      <line x1="50" y1="36" x2="266" y2="36" stroke="#93C5FD" strokeWidth="1.2" />

      {/* Dotted / Dashed Traceable "Aa Bb Cc" */}
      <text
        x="58"
        y="34"
        fontSize="33"
        fontWeight="700"
        letterSpacing="4"
        fill="none"
        stroke="#0F1E36"
        strokeWidth="1.5"
        strokeDasharray="2.4 2.4"
        strokeLinecap="round"
        fontFamily="'Plus Jakarta Sans', 'Nunito', system-ui, sans-serif"
      >
        Aa Bb Cc
      </text>
      {/* Subtle starting guide dots */}
      <circle cx="69" cy="10" r="2.1" fill="#2A9D8F" />
      <circle cx="131" cy="10" r="2.1" fill="#2A9D8F" />
      <circle cx="204" cy="12" r="2.1" fill="#2A9D8F" />
    </g>

    {/* Row 2: Second handwriting practice row */}
    <g transform="translate(0, 96)">
      <line x1="50" y1="0" x2="266" y2="0" stroke="#93C5FD" strokeWidth="1" />
      <line x1="50" y1="18" x2="266" y2="18" stroke="#F87171" strokeWidth="1" strokeDasharray="3.5 3" />
      <line x1="50" y1="36" x2="266" y2="36" stroke="#93C5FD" strokeWidth="1.2" />

      <text
        x="58"
        y="34"
        fontSize="33"
        fontWeight="700"
        letterSpacing="4"
        fill="none"
        stroke="#475569"
        strokeWidth="1.35"
        strokeDasharray="2.2 2.6"
        strokeLinecap="round"
        opacity="0.72"
        fontFamily="'Plus Jakarta Sans', 'Nunito', system-ui, sans-serif"
      >
        Dd Ee Ff
      </text>
    </g>

    {/* Bottom footer rule */}
    <line x1="50" y1="152" x2="266" y2="152" stroke="#F1F5F9" strokeWidth="1" />
    <text x="50" y="161" fontSize="6.5" fill="#94A3B8" fontFamily="system-ui, sans-serif">
      Primary Guidelines · 300 DPI Print Sheet
    </text>
  </svg>
);

/**
 * 2) Mini Worksheet Preview: Math Worksheet ("12 + 7 = __", "24 - 9 = __") + Answer Key sheet peek
 */
const MathWorksheetPreview: React.FC = () => (
  <svg
    viewBox="0 0 320 180"
    className="w-full h-full"
    role="img"
    aria-hidden="true"
  >
    {/* Answer Key Back Sheet Peek */}
    <g transform="translate(14, 4) rotate(2.5 160 90)">
      <rect x="44" y="10" width="234" height="156" rx="6" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.1" />
      <text x="218" y="26" fontSize="7" fontWeight="800" fill="#B45309" fontFamily="system-ui, sans-serif">
        KEY: 19, 15
      </text>
    </g>

    {/* Main White Math Worksheet */}
    <rect x="34" y="10" width="238" height="158" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

    {/* Sheet Header */}
    <text x="48" y="27" fontSize="9.5" fontWeight="800" fill="#0F1E36" fontFamily="system-ui, sans-serif">
      Math Practice Sheet
    </text>
    <rect x="196" y="17" width="64" height="14" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.9" />
    <text x="202" y="26.5" fontSize="7" fontWeight="700" fill="#64748B" fontFamily="system-ui, sans-serif">
      Score: ___ / 10
    </text>
    <line x1="48" y1="36" x2="260" y2="36" stroke="#E2E8F0" strokeWidth="1" />

    {/* 2x2 Neat Graded Problems */}
    <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12.5" fontWeight="700" fill="#0F1E36">
      {/* Problem 1 */}
      <text x="48" y="64" fontSize="8" fill="#94A3B8">1)</text>
      <text x="64" y="64">12 + 7 =</text>
      <line x1="128" y1="66" x2="149" y2="66" stroke="#0F1E36" strokeWidth="1.4" />

      {/* Problem 2 */}
      <text x="162" y="64" fontSize="8" fill="#94A3B8">2)</text>
      <text x="178" y="64">24 − 9 =</text>
      <line x1="242" y1="66" x2="260" y2="66" stroke="#0F1E36" strokeWidth="1.4" />

      {/* Problem 3 */}
      <text x="48" y="98" fontSize="8" fill="#94A3B8">3)</text>
      <text x="64" y="98"> 6 × 8 =</text>
      <line x1="128" y1="100" x2="149" y2="100" stroke="#0F1E36" strokeWidth="1.4" />

      {/* Problem 4 */}
      <text x="162" y="98" fontSize="8" fill="#94A3B8">4)</text>
      <text x="178" y="98">45 ÷ 5 =</text>
      <line x1="242" y1="100" x2="260" y2="100" stroke="#0F1E36" strokeWidth="1.4" />

      {/* Problem 5 */}
      <text x="48" y="132" fontSize="8" fill="#94A3B8">5)</text>
      <text x="64" y="132">18 + 6 =</text>
      <line x1="128" y1="134" x2="149" y2="134" stroke="#0F1E36" strokeWidth="1.4" />

      {/* Problem 6 */}
      <text x="162" y="132" fontSize="8" fill="#94A3B8">6)</text>
      <text x="178" y="132">32 − 8 =</text>
      <line x1="242" y1="134" x2="260" y2="134" stroke="#0F1E36" strokeWidth="1.4" />
    </g>

    {/* Mini green check stamp on answer line for visual clarity */}
    <text x="48" y="158" fontSize="6.5" fill="#64748B" fontFamily="system-ui, sans-serif">
      Page 1: Student Worksheet · Page 2: Complete Answer Key
    </text>
  </svg>
);

/**
 * 3) Mini Worksheet Preview: Crisp Vector Maze Grid with Start & Finish Markers
 */
const MazePreview: React.FC = () => (
  <svg
    viewBox="0 0 320 180"
    className="w-full h-full"
    role="img"
    aria-hidden="true"
  >
    {/* Subtle back sheet */}
    <rect x="44" y="14" width="238" height="156" rx="6" fill="#E2E8F0" opacity="0.6" />
    {/* White printable maze sheet */}
    <rect x="38" y="10" width="240" height="158" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

    {/* Sheet Header */}
    <text x="52" y="25" fontSize="8.5" fontWeight="800" fill="#0F1E36" fontFamily="system-ui, sans-serif">
      Adventure Maze
    </text>
    <text x="218" y="25" fontSize="7" fontWeight="700" fill="#64748B" fontFamily="system-ui, sans-serif">
      MEDIUM · P.1
    </text>

    {/* Crisp Vector Maze Grid (9 cols x 5 rows, cell = 20px, origin x=68, y=38) */}
    <g transform="translate(68, 38)">
      {/* Faint guided hint path */}
      <path
        d="M -6 10 H 10 V 30 H 50 V 10 H 90 V 50 H 70 V 70 H 110 V 50 H 150 V 90 H 186"
        fill="none"
        stroke="#E63946"
        strokeWidth="2.2"
        strokeDasharray="3.5 3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.32"
      />

      {/* Outer Border with top-left START opening and bottom-right FINISH opening */}
      <path
        d="M 0 0 H 180 V 80 M 180 100 H 0 V 20"
        fill="none"
        stroke="#0F1E36"
        strokeWidth="2.2"
        strokeLinecap="square"
      />

      {/* Internal Maze Walls (clean, genuine labyrinth geometry) */}
      <g stroke="#0F1E36" strokeWidth="2.1" strokeLinecap="square" fill="none">
        {/* Vertical walls */}
        <line x1="20" y1="0" x2="20" y2="20" />
        <line x1="20" y1="40" x2="20" y2="80" />
        <line x1="40" y1="20" x2="40" y2="40" />
        <line x1="40" y1="60" x2="40" y2="100" />
        <line x1="60" y1="20" x2="60" y2="80" />
        <line x1="80" y1="0" x2="80" y2="40" />
        <line x1="80" y1="60" x2="80" y2="80" />
        <line x1="100" y1="0" x2="100" y2="60" />
        <line x1="100" y1="80" x2="100" y2="100" />
        <line x1="120" y1="20" x2="120" y2="80" />
        <line x1="140" y1="0" x2="140" y2="40" />
        <line x1="140" y1="60" x2="140" y2="100" />
        <line x1="160" y1="20" x2="160" y2="80" />

        {/* Horizontal walls */}
        <line x1="0" y1="40" x2="20" y2="40" />
        <line x1="20" y1="20" x2="40" y2="20" />
        <line x1="20" y1="60" x2="40" y2="60" />
        <line x1="40" y1="40" x2="80" y2="40" />
        <line x1="60" y1="20" x2="80" y2="20" />
        <line x1="60" y1="80" x2="100" y2="80" />
        <line x1="100" y1="40" x2="140" y2="40" />
        <line x1="100" y1="60" x2="120" y2="60" />
        <line x1="120" y1="20" x2="160" y2="20" />
        <line x1="120" y1="80" x2="140" y2="80" />
        <line x1="140" y1="60" x2="160" y2="60" />
        <line x1="160" y1="40" x2="180" y2="40" />
      </g>

      {/* START Marker */}
      <circle cx="-11" cy="10" r="6.5" fill="#16A34A" />
      <polygon points="-13,7 -8,10 -13,13" fill="#FFFFFF" />
      <text x="-11" y="25" textAnchor="middle" fontSize="6" fontWeight="800" fill="#15803D" fontFamily="system-ui, sans-serif">
        START
      </text>

      {/* FINISH Marker */}
      <circle cx="191" cy="90" r="6.5" fill="#E63946" />
      <circle cx="191" cy="90" r="2.4" fill="#FFFFFF" />
      <text x="191" y="105" textAnchor="middle" fontSize="6" fontWeight="800" fill="#E63946" fontFamily="system-ui, sans-serif">
        FINISH
      </text>
    </g>
  </svg>
);

/**
 * 4) Mini Worksheet Preview: Classic Lined Paper with Horizontal Rules + Red Margin Line + Binder Punches
 */
const LinedPaperPreview: React.FC = () => (
  <svg
    viewBox="0 0 320 180"
    className="w-full h-full"
    role="img"
    aria-hidden="true"
  >
    {/* Subtle secondary grid sheet behind */}
    <g transform="translate(10, 3) rotate(2 160 90)">
      <rect x="44" y="10" width="234" height="156" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      {/* Mini graph paper lines visible on right edge */}
      <g stroke="#CBD5E1" strokeWidth="0.6">
        <line x1="258" y1="10" x2="258" y2="166" />
        <line x1="268" y1="10" x2="268" y2="166" />
      </g>
    </g>

    {/* Crisp White Classic Ruled Notebook Sheet */}
    <rect x="36" y="10" width="238" height="158" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

    {/* Top header margin space */}
    <text x="82" y="25" fontSize="7.5" fontWeight="700" fill="#64748B" fontFamily="system-ui, sans-serif">
      COLLEGE RULED · 7.1 mm
    </text>

    {/* Classic Horizontal Blue Ruled Lines */}
    <g stroke="#93C5FD" strokeWidth="1">
      <line x1="37" y1="34" x2="273" y2="34" />
      <line x1="37" y1="48" x2="273" y2="48" />
      <line x1="37" y1="62" x2="273" y2="62" />
      <line x1="37" y1="76" x2="273" y2="76" />
      <line x1="37" y1="90" x2="273" y2="90" />
      <line x1="37" y1="104" x2="273" y2="104" />
      <line x1="37" y1="118" x2="273" y2="118" />
      <line x1="37" y1="132" x2="273" y2="132" />
      <line x1="37" y1="146" x2="273" y2="146" />
      <line x1="37" y1="160" x2="273" y2="160" />
    </g>

    {/* Classic Red Vertical Margin Line */}
    <line x1="74" y1="10.5" x2="74" y2="167.5" stroke="#F87171" strokeWidth="1.4" />

    {/* Subtle 3-Hole Binder Punch Circles */}
    <g fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="0.9">
      <circle cx="52" cy="41" r="4.2" />
      <circle cx="52" cy="90" r="4.2" />
      <circle cx="52" cy="139" r="4.2" />
    </g>

    {/* Subtle sample ruled guide accent lines inside margin */}
    <line x1="82" y1="45" x2="152" y2="45" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
    <line x1="82" y1="59" x2="210" y2="59" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
    <line x1="82" y1="73" x2="184" y2="73" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" opacity="0.3" />
  </svg>
);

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
      previewBadge: indexPack.previewBadges.letterTracing,
      badgeTone: 'bg-[#2A9D8F] text-white',
      stageBg: 'bg-gradient-to-br from-[#EDF9F7] via-[#F4FBF9] to-[#E3F5F2] dark:from-[#10282A] dark:via-[#12262B] dark:to-[#0E1E26]',
      path: getLetterTracingPath(locale),
      Preview: LetterTracingPreview,
    },
    {
      id: 'math-worksheet',
      title: mathPack.ui.breadcrumbCurrent,
      description: mathPack.ui.subtitle,
      highlights: indexPack.highlights.math,
      previewBadge: indexPack.previewBadges.math,
      badgeTone: 'bg-[#D97706] text-white',
      stageBg: 'bg-gradient-to-br from-[#FFF9EB] via-[#FFFBF2] to-[#FEF2D6] dark:from-[#292112] dark:via-[#231D13] dark:to-[#1C1812]',
      path: getMathToolPath(locale),
      Preview: MathWorksheetPreview,
    },
    {
      id: 'maze',
      title: mazePack.ui.breadcrumbCurrent,
      description: mazePack.ui.subtitle,
      highlights: indexPack.highlights.maze,
      previewBadge: indexPack.previewBadges.maze,
      badgeTone: 'bg-[#E63946] text-white',
      stageBg: 'bg-gradient-to-br from-[#FFF1F2] via-[#FFF6F7] to-[#FFE4E6] dark:from-[#2B151B] dark:via-[#24151B] dark:to-[#1D1319]',
      path: getMazeToolPath(locale),
      Preview: MazePreview,
    },
    {
      id: 'lined-paper',
      title: linedPack.ui.breadcrumbCurrent,
      description: linedPack.ui.subtitle,
      highlights: indexPack.highlights.linedPaper,
      previewBadge: indexPack.previewBadges.linedPaper,
      badgeTone: 'bg-[#0F1E36] text-white dark:bg-sky-500 dark:text-slate-950',
      stageBg: 'bg-gradient-to-br from-[#F1F5F9] via-[#F8FAFC] to-[#E2E8F0] dark:from-[#132036] dark:via-[#111C2F] dark:to-[#0E1726]',
      path: getLinedPaperToolPath(locale),
      Preview: LinedPaperPreview,
    },
  ];

  const stepIcons = [SlidersHorizontal, Eye, Download];

  return (
    <main className="flex-1 max-w-[1200px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 lg:py-10">
      {/* Compact Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-3 sm:mb-4"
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

      {/* Compact Studio Header */}
      <header className="max-w-3xl mb-5 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-[1.15] text-balance">
          {indexPack.heading}
        </h1>
        <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
          {indexPack.subtitle}
        </p>

        {/* Single Subtle Trust Spec Row */}
        <div className="mt-3 sm:mt-4 inline-flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 px-3 py-1.5 rounded-full bg-[#F8FAFC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[11px] sm:text-xs font-semibold text-[#475569] dark:text-slate-300">
          {indexPack.trustSpecs.map((spec, idx) => (
            <React.Fragment key={spec}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">
                  •
                </span>
              )}
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                {idx === 0 && (
                  <Check className="w-3 h-3 text-[#2A9D8F] dark:text-[#6FD8C8] shrink-0" />
                )}
                <span>{spec}</span>
              </span>
            </React.Fragment>
          ))}
        </div>
      </header>

      {/* 4 Visual Worksheet Studio Cards */}
      <section aria-label={indexPack.heading}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {tools.map((tool) => {
            const PreviewSvg = tool.Preview;
            return (
              <a
                key={tool.id}
                href={tool.path}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946]/70 dark:hover:border-[#E63946]/70 paper-card-shadow overflow-hidden transition-all duration-200 hover:-translate-y-0.5 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] focus-visible:ring-offset-2"
              >
                {/* Realistic Vector Mini Worksheet Preview */}
                <div
                  className={`relative aspect-[16/9] w-full ${tool.stageBg} border-b border-[#E2E8F0] dark:border-slate-800 overflow-hidden px-3 py-2 sm:px-4 sm:py-3 flex items-center justify-center`}
                >
                  <div className="w-full h-full transition-transform duration-200 group-hover:scale-[1.03]">
                    <PreviewSvg />
                  </div>
                  <span
                    className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold tracking-tight shadow-xs whitespace-nowrap ${tool.badgeTone}`}
                  >
                    {tool.previewBadge}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="text-base sm:text-xl font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors leading-snug">
                      {tool.title}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed line-clamp-2">
                      {tool.description}
                    </p>
                    <p className="mt-2.5 text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {tool.highlights}
                    </p>
                  </div>

                  {/* Cleanly Separated Footer: Muted Metadata Above Full-Width Primary CTA */}
                  <div className="pt-3.5 border-t border-[#E2E8F0] dark:border-slate-800 flex flex-col gap-2.5">
                    <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      {indexPack.cardFormatMeta}
                    </div>
                    <span className="w-full h-10 sm:h-11 px-4 rounded-xl bg-[#0F1E36] group-hover:bg-[#E63946] dark:bg-slate-800 dark:group-hover:bg-[#E63946] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap">
                      <span>{indexPack.launchCta}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 3-Step Horizontal "How It Works" Studio Strip */}
      <section
        aria-labelledby="tools-how-it-works-heading"
        className="mt-8 sm:mt-12 rounded-2xl bg-[#F8FAFC] dark:bg-slate-900/70 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7"
      >
        <div className="mb-5 sm:mb-6">
          <h2
            id="tools-how-it-works-heading"
            className="text-lg sm:text-xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight"
          >
            {indexPack.howItWorks.heading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300">
            {indexPack.howItWorks.subtitle}
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {indexPack.howItWorks.steps.map((step, index) => {
            const StepIcon = stepIcons[index] || Check;
            return (
              <li
                key={step.title}
                className="relative flex items-start gap-3.5 md:flex-col md:gap-3"
              >
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-[#0F1E36] dark:text-white flex items-center justify-center shadow-xs">
                    <StepIcon className="w-4 h-4 text-[#2A9D8F] dark:text-[#6FD8C8]" />
                  </span>
                  <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-extrabold text-[#64748B] dark:text-slate-400 tabular-nums">
                    <span>0{index + 1}</span>
                    {index < 2 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#CBD5E1] dark:text-slate-600 ml-1" />
                    )}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0F1E36] dark:text-white leading-snug">
                    <span className="text-[#E63946] mr-1.5 tabular-nums">{index + 1}.</span>
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
};
