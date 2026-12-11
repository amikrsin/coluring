import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  Minus,
  PenTool,
  Plus,
  Printer,
  RotateCcw,
  Sliders,
  Sparkles,
  Type,
} from 'lucide-react';
import { Locale, PaperSize } from '../types';
import { TranslationDictionary } from '../i18n/translations';
import {
  DEFAULT_TRACING_CONFIG,
  TracingFontStyle,
  TracingLineType,
  TracingOrientation,
  TracingRowSize,
  TracingWorksheetConfig,
  computeWorksheetPlan,
  generateTracingPagePngBlob,
  generateTracingWorksheetPdfBytes,
  printTracingWorksheet,
  renderTracingPageToCanvas,
} from '../utils/letter-tracing-renderer';
import { AdSlot } from './AdSlot';

export interface LetterTracingFaqItem {
  question: string;
  answer: string;
}

export const LETTER_TRACING_FAQS: LetterTracingFaqItem[] = [
  {
    question: 'Are the generated letter tracing PDFs really free for teachers and parents?',
    answer:
      'Yes. Every worksheet you generate on Clorzilla is 100% free to download and print at 300 DPI for home practice, homeschooling, preschool, kindergarten, and classroom binders with no sign-up or paywall.',
  },
  {
    question: 'Which paper size and printer settings should I choose for crisp dotted lines?',
    answer:
      'Select US Letter (8.5 × 11 in) for North America or A4 (210 × 297 mm) for international printers. In your print dialog, choose "Actual Size" or "100% Scale" so the primary 3-line handwriting guides keep accurate spacing for young learners.',
  },
  {
    question: 'Can I create custom name tracing sheets or multi-page A–Z alphabet packs?',
    answer:
      'Yes. Click the "My Name" preset to type your child’s first and last name, or pick "A–Z Uppercase" or "a–z Lowercase" to automatically paginate the full alphabet into a single multi-page printable PDF.',
  },
];

const PRESETS: { id: string; label: string; title: string; lines: string; repeat: number }[] = [
  {
    id: 'az-upper',
    label: 'A–Z Uppercase',
    title: 'Uppercase Alphabet Tracing (A–Z)',
    lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ',
    repeat: 8,
  },
  {
    id: 'az-lower',
    label: 'a–z Lowercase',
    title: 'Lowercase Alphabet Tracing (a–z)',
    lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz',
    repeat: 8,
  },
  {
    id: 'numbers',
    label: 'Numbers 1–10',
    title: 'Numbers 1–10 Tracing Practice',
    lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
    repeat: 8,
  },
  {
    id: 'my-name',
    label: 'My Name',
    title: 'My Name Tracing Practice',
    lines: 'Emma\nEmma\nEmma\nE m m a\nEmma\nEmma',
    repeat: 3,
  },
];

interface LetterTracingGeneratorViewProps {
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
}

type MobileSettingsTab = 'content' | 'appearance' | 'paper';

export const LetterTracingGeneratorView: React.FC<LetterTracingGeneratorViewProps> = ({
  locale,
  t,
  paperSize,
  onChangePaperSize,
  onNavigate,
}) => {
  const [config, setConfig] = useState<TracingWorksheetConfig>(() => ({
    ...DEFAULT_TRACING_CONFIG,
    paperSize,
  }));
  const [activePage, setActivePage] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileSettingsTab>('content');
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Keep paper size synced with header/global toggle
  useEffect(() => {
    setConfig((prev) => (prev.paperSize === paperSize ? prev : { ...prev, paperSize }));
  }, [paperSize]);

  const plan = useMemo(() => computeWorksheetPlan(config), [config]);

  useEffect(() => {
    if (activePage >= plan.totalPages) {
      setActivePage(Math.max(0, plan.totalPages - 1));
    }
  }, [activePage, plan.totalPages]);

  // Live crisp preview render (re-runs whenever any setting, page, or font load completes)
  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      renderTracingPageToCanvas(canvasRef.current, config, activePage, 1280);
    };
    draw();
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(draw).catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [config, activePage]);

  const updateConfig = <K extends keyof TracingWorksheetConfig>(
    key: K,
    value: TracingWorksheetConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handlePaperSizeSwitch = (nextSize: PaperSize) => {
    updateConfig('paperSize', nextSize);
    onChangePaperSize(nextSize);
  };

  const handleApplyPreset = (preset: (typeof PRESETS)[number]) => {
    setConfig((prev) => ({
      ...prev,
      title: preset.title,
      linesText: preset.lines,
      repeatPerRow: preset.repeat,
    }));
    setActivePage(0);
    if (preset.id === 'my-name') {
      setMobileTab('content');
      setMobileSettingsOpen(true);
      window.setTimeout(() => {
        textareaRef.current?.focus();
        textareaRef.current?.select();
      }, 60);
    }
  };

  const handleResetDefaults = () => {
    setConfig({ ...DEFAULT_TRACING_CONFIG, paperSize });
    setActivePage(0);
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const pdfBytes = await generateTracingWorksheetPdfBytes(config);
      const safeSlug = (config.title.trim() || 'letter-tracing-practice')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
      const fileName = `clorzilla-${safeSlug || 'letter-tracing'}-${config.paperSize}.pdf`;
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      // Ignore transient browser download errors
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadPng = async () => {
    if (downloadingPng) return;
    setDownloadingPng(true);
    try {
      const blob = await generateTracingPagePngBlob(config, activePage);
      const safeSlug = (config.title.trim() || 'letter-tracing-practice')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
      const pageSuffix = plan.totalPages > 1 ? `-page-${activePage + 1}` : '';
      const fileName = `clorzilla-${safeSlug || 'letter-tracing'}${pageSuffix}.png`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      // Ignore transient canvas export errors
    } finally {
      setDownloadingPng(false);
    }
  };

  const handlePrint = async () => {
    if (printing) return;
    setPrinting(true);
    try {
      await printTracingWorksheet(config);
    } catch {
      // Ignore transient print dialog errors
    } finally {
      setPrinting(false);
    }
  };

  const handleAnchorNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };


  // Reusable settings sections (rendered stacked on desktop, tabbed on mobile)
  const contentControls = (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="tracing-title-input"
          className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
        >
          Worksheet Title
        </label>
        <input
          id="tracing-title-input"
          type="text"
          value={config.title}
          maxLength={80}
          onChange={(e) => updateConfig('title', e.target.value)}
          placeholder="Letter Tracing Practice"
          className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-semibold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
        />
      </div>

      {/* Header Checkboxes */}
      <div className="space-y-2.5">
        <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={config.showNameDate}
            onChange={(e) => updateConfig('showNameDate', e.target.checked)}
            className="w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F]"
          />
          <span>Add Name &amp; Date lines</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={config.showInstruction}
            onChange={(e) => updateConfig('showInstruction', e.target.checked)}
            className="w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F]"
          />
          <span>Add Instruction line</span>
        </label>

        {config.showInstruction && (
          <input
            type="text"
            aria-label="Instruction line text"
            value={config.instructionText}
            maxLength={120}
            onChange={(e) => updateConfig('instructionText', e.target.value)}
            placeholder="Trace the letters carefully along the dotted lines."
            className="w-full h-10 md:h-9 px-3 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-base md:text-xs font-medium text-[#475569] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
          />
        )}
      </div>

      {/* Multi-line Textarea + Quick Presets */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="tracing-lines-textarea"
            className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
          >
            Type one letter or word per line
          </label>
          <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
            {plan.parsedLines.length} {plan.parsedLines.length === 1 ? 'row' : 'rows'} ·{' '}
            {plan.totalPages} {plan.totalPages === 1 ? 'page' : 'pages'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="h-9 px-3 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 hover:bg-[#2A9D8F] hover:text-white border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold text-[#0F1E36] dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          id="tracing-lines-textarea"
          rows={5}
          maxLength={2000}
          value={config.linesText}
          onChange={(e) => updateConfig('linesText', e.target.value)}
          placeholder={'A\nA\na\na\nB\nb'}
          className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-mono font-medium text-[#0F1E36] dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] resize-y"
        />
      </div>

      {/* Repeat per row (1 to 12, default 8) */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <label
            htmlFor="tracing-repeat-input"
            className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
          >
            Repeat per row
          </label>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400">
            1 to 12 times (auto-fits width)
          </span>
        </div>
        <div className="inline-flex items-center gap-1 bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 rounded-xl p-1 shrink-0">
          <button
            type="button"
            aria-label="Decrease repeats per row"
            disabled={config.repeatPerRow <= 1}
            onClick={() =>
              updateConfig('repeatPerRow', Math.max(1, config.repeatPerRow - 1))
            }
            className="w-9 h-9 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center text-[#0F1E36] dark:text-white cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <input
            id="tracing-repeat-input"
            type="number"
            min={1}
            max={12}
            value={config.repeatPerRow}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              if (!Number.isNaN(parsed)) {
                updateConfig('repeatPerRow', Math.max(1, Math.min(12, parsed)));
              }
            }}
            className="w-11 text-center bg-transparent text-base md:text-sm font-extrabold tabular-nums text-[#0F1E36] dark:text-white focus:outline-none"
          />
          <button
            type="button"
            aria-label="Increase repeats per row"
            disabled={config.repeatPerRow >= 12}
            onClick={() =>
              updateConfig('repeatPerRow', Math.min(12, config.repeatPerRow + 1))
            }
            className="w-9 h-9 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center text-[#0F1E36] dark:text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const appearanceControls = (
    <div className="space-y-4">
      {/* Font Style */}
      <div>
        <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
          Font Style
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'print-dashed', label: 'Print Dashed', sample: 'Aa' },
              { id: 'dotted', label: 'Dotted Trace', sample: 'Aa' },
              { id: 'cursive-dashed', label: 'Cursive Dashed', sample: 'Aa' },
            ] as { id: TracingFontStyle; label: string; sample: string }[]
          ).map((opt) => {
            const active = config.fontStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateConfig('fontStyle', opt.id)}
                className={`min-w-0 px-1.5 py-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  active
                    ? 'bg-[#0F1E36] text-white border-[#0F1E36] shadow-xs'
                    : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                }`}
              >
                <span
                  className={`text-base font-bold leading-none ${
                    opt.id === 'cursive-dashed' ? 'italic font-serif' : ''
                  } ${opt.id === 'dotted' ? 'tracking-widest' : ''}`}
                >
                  {opt.sample}
                </span>
                <span className="text-[11px] font-bold leading-tight">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Line Type */}
      <div>
        <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
          Line Type
        </span>
        <div className="grid grid-cols-1 gap-1.5">
          {(
            [
              {
                id: 'primary-3-line',
                label: 'Primary 3-Line Guide',
                sub: 'Solid top & baseline + dashed midline',
              },
              {
                id: 'baseline-only',
                label: 'Baseline Only',
                sub: 'Single bottom guide line',
              },
              {
                id: 'none',
                label: 'No Lines',
                sub: 'Clean open tracing page',
              },
            ] as { id: TracingLineType; label: string; sub: string }[]
          ).map((opt) => {
            const active = config.lineType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateConfig('lineType', opt.id)}
                className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#2A9D8F]/10 dark:bg-[#2A9D8F]/20 border-[#2A9D8F] text-[#0F1E36] dark:text-white'
                    : 'bg-[#FAF8F5] dark:bg-slate-800 border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:border-[#94A3B8]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold">{opt.label}</div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {opt.sub}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                    active ? 'border-[#2A9D8F]' : 'border-[#CBD5E1] dark:border-slate-600'
                  }`}
                >
                  {active && <span className="w-2 h-2 rounded-full bg-[#2A9D8F]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row Size */}
      <div>
        <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
          Row Size
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'preschool', label: 'Preschool', sub: 'Large' },
              { id: 'primary', label: 'Primary', sub: 'Medium' },
              { id: 'elementary', label: 'Elementary', sub: 'Small' },
            ] as { id: TracingRowSize; label: string; sub: string }[]
          ).map((opt) => {
            const active = config.rowSize === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateConfig('rowSize', opt.id)}
                className={`min-w-0 px-1.5 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                    : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                }`}
              >
                <div className="text-[11px] lg:text-xs font-extrabold leading-tight truncate">
                  {opt.label}
                </div>
                <div
                  className={`text-[10px] font-semibold mt-0.5 ${
                    active ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {opt.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Letter Spacing Slider */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="tracing-spacing-slider"
            className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
          >
            Letter Spacing
          </label>
          <span className="text-xs font-bold text-[#2A9D8F] tabular-nums">
            {config.letterSpacing <= 1
              ? 'Tight'
              : config.letterSpacing <= 4
              ? 'Standard'
              : config.letterSpacing <= 7
              ? 'Wide'
              : 'Extra Wide'}
          </span>
        </div>
        <input
          id="tracing-spacing-slider"
          type="range"
          min={0}
          max={10}
          step={1}
          value={config.letterSpacing}
          onChange={(e) => updateConfig('letterSpacing', Number(e.target.value))}
          className="w-full h-2 rounded-lg bg-[#E2E8F0] dark:bg-slate-700 accent-[#2A9D8F] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-semibold text-[#64748B] dark:text-slate-400 mt-1">
          <span>Tight</span>
          <span>Wide</span>
        </div>
      </div>
    </div>
  );

  const paperControls = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        {/* Paper Format */}
        <div>
          <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
            Paper Format
          </span>
          <div
            role="group"
            aria-label="Paper format"
            className="grid grid-cols-2 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
          >
            <button
              type="button"
              aria-pressed={config.paperSize === 'letter'}
              onClick={() => handlePaperSizeSwitch('letter')}
              className={`h-10 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                config.paperSize === 'letter'
                  ? 'bg-[#0F1E36] text-white shadow-xs'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
              }`}
            >
              {t.pack.usLetter}
            </button>
            <button
              type="button"
              aria-pressed={config.paperSize === 'a4'}
              onClick={() => handlePaperSizeSwitch('a4')}
              className={`h-10 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                config.paperSize === 'a4'
                  ? 'bg-[#0F1E36] text-white shadow-xs'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
              }`}
            >
              A4
            </button>
          </div>
        </div>

        {/* Orientation */}
        <div>
          <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
            Orientation
          </span>
          <div
            role="group"
            aria-label="Paper orientation"
            className="grid grid-cols-2 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
          >
            {(
              [
                { id: 'portrait', label: 'Portrait' },
                { id: 'landscape', label: 'Landscape' },
              ] as { id: TracingOrientation; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={config.orientation === opt.id}
                onClick={() => updateConfig('orientation', opt.id)}
                className={`h-10 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  config.orientation === opt.id
                    ? 'bg-[#0F1E36] text-white shadow-xs'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Export Actions */}
      <div className="hidden md:flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          disabled={downloadingPdf}
          onClick={handleDownloadPdf}
          className="w-full h-12 px-3 lg:px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-xs lg:text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
        >
          {downloadingPdf ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Building 300 DPI PDF...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 shrink-0" />
              <span>
                Download Free PDF ({config.paperSize === 'a4' ? 'A4' : t.pack.usLetter})
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={downloadingPng}
          onClick={handleDownloadPng}
          className="w-full h-11 px-3 lg:px-4 rounded-xl bg-white dark:bg-slate-800 hover:border-[#2A9D8F] border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-65 text-[#0F1E36] dark:text-white text-xs lg:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          {downloadingPng ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Saving 300 DPI PNG...</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4 text-[#2A9D8F] shrink-0" />
              <span>Download Page Image (PNG)</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={printing}
          onClick={handlePrint}
          className="w-full h-11 px-4 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] disabled:opacity-65 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {printing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#FFB703] shrink-0" />
              <span>Preparing Print...</span>
            </>
          ) : (
            <>
              <Printer className="w-4 h-4 text-[#FFB703] shrink-0" />
              <span>Print Worksheet</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-3 sm:mb-4"
      >
        <a
          href={`/${locale}/`}
          onClick={(e) => handleAnchorNav(e, `/${locale}/`)}
          className="hover:text-[#E63946] transition-colors"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#475569] dark:text-slate-300">Tools</span>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#0F1E36] dark:text-white font-bold truncate">
          Letter Tracing Worksheet Generator
        </span>
      </nav>

      {/* Clean Compact Page Header */}
      <header className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F1E36] dark:text-white leading-tight">
            Letter Tracing Worksheet Generator
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
            Create custom dotted, dashed, or cursive handwriting sheets for kids in seconds.
            Download crisp 300 DPI PDFs in US Letter or A4 — free, zero sign-up.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="self-start sm:self-auto h-9 px-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#2A9D8F] text-xs font-bold text-[#475569] dark:text-slate-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </header>

      {/* Main Responsive Generator Grid: Preview Left (7-8 cols) + Settings Right (4-5 cols) */}
      <section
        aria-label="Worksheet generator studio"
        className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-start"
      >
        {/* LEFT COLUMN (7–8 cols on md/lg): Live A4 / US Letter Worksheet Preview */}
        <div className="md:col-span-7 lg:col-span-8 md:sticky md:top-20">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 paper-card-shadow">
            {/* Preview Top Meta Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#F1F5F9] dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-[#475569] dark:text-slate-300">
                <FileText className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                <span>
                  Live Preview · {config.paperSize === 'a4' ? 'A4' : t.pack.usLetter} ·{' '}
                  {config.orientation === 'landscape' ? 'Landscape' : 'Portrait'} · 300 DPI
                </span>
              </div>

              {plan.totalPages > 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous worksheet page"
                    disabled={activePage <= 0}
                    onClick={() => setActivePage((p) => Math.max(0, p - 1))}
                    className="w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#FAF8F5] dark:hover:bg-slate-800 disabled:opacity-40 flex items-center justify-center text-[#0F1E36] dark:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2 text-xs font-extrabold tabular-nums text-[#0F1E36] dark:text-white">
                    Page {activePage + 1} / {plan.totalPages}
                  </span>
                  <button
                    type="button"
                    aria-label="Next worksheet page"
                    disabled={activePage >= plan.totalPages - 1}
                    onClick={() =>
                      setActivePage((p) => Math.min(plan.totalPages - 1, p + 1))
                    }
                    className="w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#FAF8F5] dark:hover:bg-slate-800 disabled:opacity-40 flex items-center justify-center text-[#0F1E36] dark:text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Paper Stage */}
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1320] border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                aria-label="Live printable letter tracing worksheet preview"
                className="block max-w-full w-auto h-auto max-h-[46vh] sm:max-h-[56vh] md:max-h-[78vh] bg-white rounded-lg border border-[#E2E8F0] shadow-[0_6px_24px_rgba(15,30,54,0.08)]"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4–5 cols on md/lg): Unified Responsive Settings Panel (single DOM tree — zero duplicate IDs) */}
        <div className="md:col-span-5 lg:col-span-4">
          <div className="rounded-2xl md:rounded-none bg-white md:bg-transparent dark:bg-slate-900 md:dark:bg-transparent border md:border-0 border-[#E2E8F0] dark:border-slate-800 paper-card-shadow md:shadow-none overflow-hidden md:overflow-visible">
            {/* Mobile-only collapsible header */}
            <button
              type="button"
              onClick={() => setMobileSettingsOpen((v) => !v)}
              aria-expanded={mobileSettingsOpen}
              className="md:hidden w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#FAF8F5] dark:bg-slate-800/60 border-b border-[#E2E8F0] dark:border-slate-800 cursor-pointer"
            >
              <span className="flex items-center gap-2 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                <Sliders className="w-4 h-4 text-[#2A9D8F]" />
                <span>Customize Worksheet</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] transition-transform ${
                  mobileSettingsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Mobile-only tab switcher */}
            {mobileSettingsOpen && (
              <div
                role="tablist"
                aria-label="Worksheet settings tabs"
                className="md:hidden grid grid-cols-3 p-1.5 gap-1 bg-[#FAF8F5] dark:bg-slate-800/40 border-b border-[#E2E8F0] dark:border-slate-800"
              >
                {(
                  [
                    { id: 'content', label: 'Content', icon: Type },
                    { id: 'appearance', label: 'Style', icon: Sparkles },
                    { id: 'paper', label: 'Paper', icon: FileText },
                  ] as { id: MobileSettingsTab; label: string; icon: typeof Type }[]
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = mobileTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMobileTab(tab.id)}
                      className={`h-11 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F1E36] text-white shadow-xs'
                          : 'text-[#475569] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Single-instance Settings Sections (tabbed on mobile when expanded, stacked cards on desktop) */}
            <div className={`${mobileSettingsOpen ? 'block' : 'hidden md:block'} md:space-y-4`}>
              <div
                className={`${
                  mobileTab === 'content' ? 'block' : 'hidden md:block'
                } p-4 md:p-5 md:rounded-2xl md:bg-white md:dark:bg-slate-900 md:border md:border-[#E2E8F0] md:dark:border-slate-800 md:paper-card-shadow`}
              >
                <h2 className="hidden md:flex text-sm font-extrabold text-[#0F1E36] dark:text-white items-center gap-2 mb-3.5 pb-2.5 border-b border-[#F1F5F9] dark:border-slate-800">
                  <Type className="w-4 h-4 text-[#E63946]" />
                  <span>Page Content</span>
                </h2>
                {contentControls}
              </div>

              <div
                className={`${
                  mobileTab === 'appearance' ? 'block' : 'hidden md:block'
                } p-4 md:p-5 md:rounded-2xl md:bg-white md:dark:bg-slate-900 md:border md:border-[#E2E8F0] md:dark:border-slate-800 md:paper-card-shadow`}
              >
                <h2 className="hidden md:flex text-sm font-extrabold text-[#0F1E36] dark:text-white items-center gap-2 mb-3.5 pb-2.5 border-b border-[#F1F5F9] dark:border-slate-800">
                  <PenTool className="w-4 h-4 text-[#2A9D8F]" />
                  <span>Appearance</span>
                </h2>
                {appearanceControls}
              </div>

              <div
                className={`${
                  mobileTab === 'paper' ? 'block' : 'hidden md:block'
                } p-4 md:p-5 md:rounded-2xl md:bg-white md:dark:bg-slate-900 md:border md:border-[#E2E8F0] md:dark:border-slate-800 md:paper-card-shadow`}
              >
                <h2 className="hidden md:flex text-sm font-extrabold text-[#0F1E36] dark:text-white items-center gap-2 mb-3.5 pb-2.5 border-b border-[#F1F5F9] dark:border-slate-800">
                  <FileText className="w-4 h-4 text-[#0F1E36] dark:text-[#FFB703]" />
                  <span>Paper &amp; Export</span>
                </h2>
                {paperControls}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Non-intrusive AdSense Slot (automatically collapses when unfilled) */}
      <div className="my-8">
        <AdSlot slotId="letter-tracing-below-tool" format="leaderboard" />
      </div>

      {/* SEO Editorial Guide (~200 words) + 3-Question FAQ */}
      <section className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <article className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white">
            How to Use This Letter Tracing Generator
          </h2>
          <div className="mt-3 space-y-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed">
            <p>
              Creating tailored handwriting worksheets takes less than a minute. Start by typing
              any letters, sight words, numbers, or your child’s name into the text box—one item
              per line—or tap a quick preset such as <strong>A–Z Uppercase</strong>,{' '}
              <strong>a–z Lowercase</strong>, <strong>Numbers 1–10</strong>, or{' '}
              <strong>My Name</strong>. Choose how many times each row repeats, then pick your
              preferred tracing style: classic single-stroke <strong>Print Dashed</strong>,{' '}
              <strong>Dotted Trace</strong>, or slanted <strong>Cursive Dashed</strong>.
            </p>
            <p>
              Match the guide lines and row height to your learner’s stage. Beginners in preschool
              and pre-K benefit most from <strong>Preschool (Large)</strong> rows with the{' '}
              <strong>Primary 3-Line Guide</strong> (solid sky and baseline with a dashed midline),
              while older kids practicing neatness can switch to <strong>Primary</strong> or{' '}
              <strong>Elementary</strong> rows and adjust letter spacing as their control grows.
            </p>
            <p>
              <strong>Printing Tips:</strong> Select <strong>US Letter</strong> or{' '}
              <strong>A4</strong> to match your paper tray, then click{' '}
              <strong>Download Free PDF</strong> for a sharp 300 DPI file. In your print settings,
              choose <em>Actual Size (100%)</em> on 90–120 gsm matte paper—or slip finished pages
              into clear dry-erase pockets so kids can practice again and again with whiteboard
              markers.
            </p>
          </div>
        </article>

        {/* 3-Question FAQ Accordion (mirrors FAQPage JSON-LD schema) */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {LETTER_TRACING_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-start justify-between gap-3 text-left cursor-pointer group"
                  >
                    <span className="text-sm font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 mt-0.5 transition-transform ${
                        isOpen ? 'rotate-180 text-[#E63946]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom Export Bar (< 768px): Download PDF + Download PNG */}
      <div
        role="region"
        aria-label="Worksheet export actions"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B1320]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-slate-800 shadow-[0_-6px_24px_rgba(15,30,54,0.08)] px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-[540px] mx-auto grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={downloadingPdf}
            onClick={handleDownloadPdf}
            className="min-w-0 h-11 px-2.5 sm:px-3.5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Building PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>Download PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={downloadingPng}
            onClick={handleDownloadPng}
            className="min-w-0 h-11 px-2.5 sm:px-3.5 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] active:scale-[0.99] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPng ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#FFB703] shrink-0" />
                <span>Saving PNG...</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4 text-[#FFB703] shrink-0" />
                <span>Download PNG</span>
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
};
