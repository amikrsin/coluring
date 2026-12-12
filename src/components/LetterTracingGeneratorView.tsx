import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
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
  LETTER_TRACING_LOCALES,
  LetterTracingFaqItem,
  TRACING_LANGUAGE_ORDER,
  TracingPresetItem,
  findMatchingPresetId,
  getTracingLocalePack,
  isBuiltInTracingInstruction,
  isBuiltInTracingTitle,
} from '../data/letter-tracing-i18n';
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
import { getToolsIndexPath } from '../data/tools-index-i18n';
import { triggerBlobDownload } from '../utils/download-file';
import { AdSlot } from './AdSlot';

export type { LetterTracingFaqItem };
export const LETTER_TRACING_FAQS: LetterTracingFaqItem[] = LETTER_TRACING_LOCALES.en.seo.faqs;

interface LetterTracingGeneratorViewProps {
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  printSetCount?: number;
  onOpenPrintSet?: () => void;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
}

type MobileSettingsTab = 'content' | 'appearance' | 'paper';

function toSafeFilenameSlug(input: string, fallback: string): string {
  const cleaned = input
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'l')
    .replace(/ß/g, 'ss')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'oe')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

export const LetterTracingGeneratorView: React.FC<LetterTracingGeneratorViewProps> = ({
  locale,
  t,
  paperSize,
  printSetCount = 0,
  onOpenPrintSet,
  onChangePaperSize,
  onNavigate,
}) => {
  const uiPack = getTracingLocalePack(locale);
  const { ui, seo } = uiPack;

  const [config, setConfig] = useState<TracingWorksheetConfig>(() => {
    const initialPack = getTracingLocalePack(locale);
    return {
      ...DEFAULT_TRACING_CONFIG,
      language: locale,
      title: initialPack.defaultTitle,
      instructionText: initialPack.defaultInstruction,
      linesText: initialPack.starterLines,
      paperSize: initialPack.defaultPaperSize,
    };
  });

  const [activePage, setActivePage] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileSettingsTab>('content');
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const userOverrodePaperRef = useRef(false);
  const prevLocaleRef = useRef<Locale>(locale);
  const prevGlobalPaperRef = useRef<PaperSize>(paperSize);

  const worksheetPack = getTracingLocalePack(config.language);

  const applyWorksheetLanguage = (nextLang: Locale) => {
    const nextPack = getTracingLocalePack(nextLang);
    setConfig((prev) => {
      const matchedPresetId = findMatchingPresetId(prev.linesText);
      let nextLines = prev.linesText;
      let nextTitle = prev.title;
      let nextRepeat = prev.repeatPerRow;

      if (matchedPresetId === 'starter') {
        nextLines = nextPack.starterLines;
      } else if (matchedPresetId) {
        const equivalentPreset = nextPack.presets.find((p) => p.id === matchedPresetId);
        if (equivalentPreset) {
          nextLines = equivalentPreset.lines;
          nextRepeat = equivalentPreset.repeat;
          if (isBuiltInTracingTitle(prev.title)) {
            nextTitle = equivalentPreset.title;
          }
        } else {
          // e.g. switching from Special Letters preset to English (which has no Special Letters)
          nextLines = nextPack.starterLines;
          if (isBuiltInTracingTitle(prev.title)) {
            nextTitle = nextPack.defaultTitle;
          }
        }
      }

      if (nextTitle === prev.title && isBuiltInTracingTitle(prev.title)) {
        nextTitle = nextPack.defaultTitle;
      }

      const nextInstruction = isBuiltInTracingInstruction(prev.instructionText)
        ? matchedPresetId === 'numbers'
          ? nextPack.numbersInstruction
          : nextPack.defaultInstruction
        : prev.instructionText;

      const nextPaperSize = userOverrodePaperRef.current
        ? prev.paperSize
        : nextPack.defaultPaperSize;

      return {
        ...prev,
        language: nextLang,
        title: nextTitle,
        instructionText: nextInstruction,
        linesText: nextLines,
        repeatPerRow: nextRepeat,
        paperSize: nextPaperSize,
      };
    });
    setActivePage(0);
  };

  // Auto-sync worksheet language whenever the active site language route changes
  useEffect(() => {
    if (prevLocaleRef.current !== locale) {
      prevLocaleRef.current = locale;
      applyWorksheetLanguage(locale);
    }
  }, [locale]);

  // Respect explicit header paper-size toggle changes after initial mount
  useEffect(() => {
    if (prevGlobalPaperRef.current !== paperSize) {
      prevGlobalPaperRef.current = paperSize;
      userOverrodePaperRef.current = true;
      setConfig((prev) => (prev.paperSize === paperSize ? prev : { ...prev, paperSize }));
    }
  }, [paperSize]);

  const plan = useMemo(() => computeWorksheetPlan(config), [config]);

  useEffect(() => {
    if (activePage >= plan.totalPages) {
      setActivePage(Math.max(0, plan.totalPages - 1));
    }
  }, [activePage, plan.totalPages]);

  // Live crisp preview render (re-runs whenever any setting, page, or font load completes)
  useEffect(() => {
    if (plan.isEmpty) return;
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
  }, [config, activePage, plan.isEmpty]);

  const updateConfig = <K extends keyof TracingWorksheetConfig>(
    key: K,
    value: TracingWorksheetConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handlePaperSizeSwitch = (nextSize: PaperSize) => {
    userOverrodePaperRef.current = true;
    prevGlobalPaperRef.current = nextSize;
    updateConfig('paperSize', nextSize);
    onChangePaperSize(nextSize);
  };

  const handleApplyPreset = (preset: TracingPresetItem) => {
    setConfig((prev) => ({
      ...prev,
      title: preset.title,
      linesText: preset.lines,
      repeatPerRow: preset.repeat,
      instructionText: isBuiltInTracingInstruction(prev.instructionText)
        ? preset.id === 'numbers'
          ? worksheetPack.numbersInstruction
          : worksheetPack.defaultInstruction
        : prev.instructionText,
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

  const handleInsertDiacritic = (charToInsert: string) => {
    const el = textareaRef.current;
    if (!el) {
      setConfig((prev) => ({
        ...prev,
        linesText: (prev.linesText + charToInsert).slice(0, 2000),
      }));
      return;
    }

    const start = el.selectionStart ?? config.linesText.length;
    const end = el.selectionEnd ?? config.linesText.length;
    const nextText = (
      config.linesText.slice(0, start) +
      charToInsert +
      config.linesText.slice(end)
    ).slice(0, 2000);

    updateConfig('linesText', nextText);
    const nextCaret = Math.min(nextText.length, start + charToInsert.length);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleResetDefaults = () => {
    const resetPack = getTracingLocalePack(locale);
    setConfig({
      ...DEFAULT_TRACING_CONFIG,
      language: locale,
      title: resetPack.defaultTitle,
      instructionText: resetPack.defaultInstruction,
      linesText: resetPack.starterLines,
      // Preserve global header paper size setting cleanly
      paperSize,
    });
    setActivePage(0);
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf || plan.isEmpty) return;
    setDownloadingPdf(true);
    try {
      const pdfBytes = await generateTracingWorksheetPdfBytes(config);
      const safeSlug = toSafeFilenameSlug(config.title, 'letter-tracing');
      const fileName = `clorzilla-${safeSlug}-${config.language}-${config.paperSize}.pdf`;
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      triggerBlobDownload(blob, fileName);
    } catch {
      // Ignore transient browser download errors
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadPng = async () => {
    if (downloadingPng || plan.isEmpty) return;
    setDownloadingPng(true);
    try {
      const blob = await generateTracingPagePngBlob(config, activePage);
      const safeSlug = toSafeFilenameSlug(config.title, 'letter-tracing');
      const pageSuffix = plan.totalPages > 1 ? `-page-${activePage + 1}` : '';
      const fileName = `clorzilla-${safeSlug}-${config.language}${pageSuffix}.png`;
      triggerBlobDownload(blob, fileName);
    } catch {
      // Ignore transient canvas export errors
    } finally {
      setDownloadingPng(false);
    }
  };

  const handlePrint = async () => {
    if (printing || plan.isEmpty) return;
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
      {/* Worksheet Language Quick Selector */}
      <div>
        <label
          htmlFor="tracing-language-select"
          className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
        >
          <Globe className="w-3.5 h-3.5 text-[#2A9D8F] shrink-0" />
          <span>{ui.worksheetLanguage}</span>
        </label>
        <div className="relative">
          <select
            id="tracing-language-select"
            value={config.language}
            onChange={(e) => applyWorksheetLanguage(e.target.value as Locale)}
            className="w-full h-10 pl-3 pr-9 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] appearance-none cursor-pointer"
          >
            {TRACING_LANGUAGE_ORDER.map((code) => {
              const pack = LETTER_TRACING_LOCALES[code];
              return (
                <option key={code} value={code}>
                  {pack.nativeName} ({pack.shortCode} ·{' '}
                  {pack.defaultPaperSize === 'letter' ? t.pack.usLetter : 'A4'})
                </option>
              );
            })}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]"
          />
        </div>
      </div>

      {/* Worksheet Title */}
      <div>
        <label
          htmlFor="tracing-title-input"
          className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
        >
          {ui.worksheetTitle}
        </label>
        <input
          id="tracing-title-input"
          type="text"
          value={config.title}
          maxLength={80}
          onChange={(e) => updateConfig('title', e.target.value)}
          placeholder={worksheetPack.defaultTitle}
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
          <span>
            {ui.addNameDate}{' '}
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              ({worksheetPack.nameLabel.replace(/:$/, '')} /{' '}
              {worksheetPack.dateLabel.replace(/:$/, '')})
            </span>
          </span>
        </label>

        <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={config.showInstruction}
            onChange={(e) => updateConfig('showInstruction', e.target.checked)}
            className="w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F]"
          />
          <span>{ui.addInstruction}</span>
        </label>

        {config.showInstruction && (
          <input
            type="text"
            aria-label={ui.addInstruction}
            value={config.instructionText}
            maxLength={120}
            onChange={(e) => updateConfig('instructionText', e.target.value)}
            placeholder={worksheetPack.defaultInstruction}
            className="w-full h-10 md:h-9 px-3 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-base md:text-xs font-medium text-[#475569] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
          />
        )}
      </div>

      {/* Multi-line Textarea + Language-Specific Quick Presets + Quick-Insert Accent Bar */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="tracing-lines-textarea"
            className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
          >
            {ui.linesPrompt}
          </label>
          <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums shrink-0">
            {plan.parsedLines.length}{' '}
            {plan.parsedLines.length === 1 ? ui.rowSingular : ui.rowPlural} · {plan.totalPages}{' '}
            {plan.totalPages === 1 ? ui.pageSingular : ui.pagePlural}
          </span>
        </div>

        {/* Dynamic Presets for Active Worksheet Language */}
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {worksheetPack.presets.map((preset) => (
            <button
              key={`${config.language}-${preset.id}`}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 hover:bg-[#2A9D8F] hover:text-white border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold text-[#0F1E36] dark:text-slate-200 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Quick-Insert Diacritic / Special Character Bar for Non-English Languages */}
        {worksheetPack.diacritics.length > 0 && (
          <div className="mb-2 rounded-xl bg-[#FAF8F5] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-700 p-2">
            <div className="text-[11px] font-bold text-[#475569] dark:text-slate-300 mb-1.5">
              {ui.quickInsertAccents}
            </div>
            <div className="flex flex-wrap gap-1">
              {worksheetPack.diacritics.map((char) => (
                <button
                  key={`${config.language}-char-${char}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleInsertDiacritic(char)}
                  aria-label={`Insert ${char}`}
                  className="min-w-[30px] h-8 px-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-[#0F1E36] hover:text-white active:scale-95 border border-[#CBD5E1] dark:border-slate-700 text-xs font-extrabold text-[#0F1E36] dark:text-slate-100 transition-all cursor-pointer flex items-center justify-center"
                >
                  {char}
                </button>
              ))}
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          id="tracing-lines-textarea"
          rows={5}
          maxLength={2000}
          value={config.linesText}
          onChange={(e) => updateConfig('linesText', e.target.value)}
          placeholder={worksheetPack.starterLines}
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
            {ui.repeatPerRow}
          </label>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400">
            {ui.repeatHint}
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
          {ui.fontStyle}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'print-dashed', label: ui.fontPrintDashed, sample: 'Aa' },
              { id: 'dotted', label: ui.fontDotted, sample: 'Aa' },
              { id: 'cursive-dashed', label: ui.fontCursiveDashed, sample: 'Aa' },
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
                  style={
                    opt.id === 'cursive-dashed'
                      ? { fontFamily: '"Dancing Script", cursive' }
                      : undefined
                  }
                  className={`leading-none font-bold ${
                    opt.id === 'cursive-dashed' ? 'text-xl' : 'text-base'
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
          {ui.lineType}
        </span>
        <div className="grid grid-cols-1 gap-1.5">
          {(
            [
              {
                id: 'primary-3-line',
                label: ui.linePrimaryLabel,
                sub: ui.linePrimarySub,
              },
              {
                id: 'baseline-only',
                label: ui.lineBaselineLabel,
                sub: ui.lineBaselineSub,
              },
              {
                id: 'none',
                label: ui.lineNoneLabel,
                sub: ui.lineNoneSub,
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
          {ui.rowSize}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'preschool', label: ui.rowPreschool, sub: ui.rowPreschoolSub },
              { id: 'primary', label: ui.rowPrimary, sub: ui.rowPrimarySub },
              { id: 'elementary', label: ui.rowElementary, sub: ui.rowElementarySub },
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
            {ui.letterSpacing}
          </label>
          <span className="text-xs font-bold text-[#2A9D8F] tabular-nums">
            {config.letterSpacing <= 1
              ? ui.spacingTight
              : config.letterSpacing <= 4
              ? ui.spacingStandard
              : config.letterSpacing <= 7
              ? ui.spacingWide
              : ui.spacingExtraWide}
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
          <span>{ui.spacingTight}</span>
          <span>{ui.spacingWide}</span>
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
            {ui.paperFormat}
          </span>
          <div
            role="group"
            aria-label={ui.paperFormat}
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
            {ui.orientation}
          </span>
          <div
            role="group"
            aria-label={ui.orientation}
            className="grid grid-cols-2 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
          >
            {(
              [
                { id: 'portrait', label: ui.portrait },
                { id: 'landscape', label: ui.landscape },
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
          disabled={downloadingPdf || plan.isEmpty}
          onClick={handleDownloadPdf}
          className="w-full h-12 px-3 lg:px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs lg:text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
        >
          {downloadingPdf ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{ui.buildingPdf300}</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {ui.downloadFreePdf} ({config.paperSize === 'a4' ? 'A4' : t.pack.usLetter})
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={downloadingPng || plan.isEmpty}
          onClick={handleDownloadPng}
          className="w-full h-11 px-3 lg:px-4 rounded-xl bg-white dark:bg-slate-800 hover:border-[#2A9D8F] border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-[#0F1E36] dark:text-white text-xs lg:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          {downloadingPng ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{ui.savingPng300}</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4 text-[#2A9D8F] shrink-0" />
              <span>{ui.downloadPngDesktop}</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={printing || plan.isEmpty}
          onClick={handlePrint}
          className="w-full h-11 px-4 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {printing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#FFB703] shrink-0" />
              <span>{ui.preparingPrint}</span>
            </>
          ) : (
            <>
              <Printer className="w-4 h-4 text-[#FFB703] shrink-0" />
              <span>{ui.printWorksheet}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-24 md:pb-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-3 sm:mb-4 min-w-0"
      >
        <a
          href={`/${locale}/`}
          onClick={(e) => handleAnchorNav(e, `/${locale}/`)}
          className="hover:text-[#E63946] transition-colors shrink-0"
        >
          {ui.home}
        </a>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <a
          href={getToolsIndexPath(locale)}
          onClick={(e) => handleAnchorNav(e, getToolsIndexPath(locale))}
          className="hover:text-[#E63946] transition-colors shrink-0"
        >
          {ui.tools}
        </a>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#0F1E36] dark:text-white font-bold truncate min-w-0">
          {ui.pageTitle}
        </span>
      </nav>

      {/* Clean Compact Page Header */}
      <header className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="max-w-2xl min-w-0">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F1E36] dark:text-white leading-tight">
            {ui.pageTitle}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
            {ui.pageSubtitle}
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-1 shrink-0">
          <button
            type="button"
            title={ui.resetDefaultsPaperNote}
            onClick={handleResetDefaults}
            className="self-start sm:self-auto h-9 px-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#2A9D8F] text-xs font-bold text-[#475569] dark:text-slate-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{ui.resetDefaults}</span>
          </button>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400 sm:text-right max-w-[260px] leading-snug">
            {ui.resetDefaultsPaperNote}
          </span>
        </div>
      </header>

      {/* Main Responsive Generator Grid: Preview Left (7-8 cols) + Settings Right (4-5 cols) */}
      <section
        aria-label={ui.pageTitle}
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
                  {ui.livePreview} · {worksheetPack.nativeName} ·{' '}
                  {config.paperSize === 'a4' ? 'A4' : t.pack.usLetter} ·{' '}
                  {config.orientation === 'landscape' ? ui.landscape : ui.portrait} · 300 DPI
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
                    {ui.pageCounter(activePage + 1, plan.totalPages)}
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
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1320] border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 flex items-center justify-center min-h-[260px]">
              {plan.isEmpty ? (
                <div className="max-w-sm text-center py-8 px-4 space-y-3">
                  <div className="w-11 h-11 mx-auto rounded-2xl bg-[#2A9D8F]/12 text-[#2A9D8F] flex items-center justify-center">
                    <Type className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#0F1E36] dark:text-white">
                    {ui.emptyPreviewTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                    {ui.emptyPreviewMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => updateConfig('linesText', worksheetPack.starterLines)}
                    className="h-10 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#21867A] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{ui.emptyPreviewCta}</span>
                  </button>
                </div>
              ) : (
                <canvas
                  ref={canvasRef}
                  aria-label={ui.livePreview}
                  className={`block max-w-full w-auto h-auto max-h-[46vh] sm:max-h-[56vh] ${
                    printSetCount > 0 ? 'md:max-h-[64vh] xl:max-h-[68vh]' : 'md:max-h-[78vh]'
                  } bg-white rounded-lg border border-[#E2E8F0] shadow-[0_6px_24px_rgba(15,30,54,0.08)]`}
                />
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4–5 cols on md/lg): Unified Responsive Settings Panel */}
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
                <span>{ui.customizeWorksheet}</span>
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
                aria-label={ui.customizeWorksheet}
                className="md:hidden grid grid-cols-3 p-1.5 gap-1 bg-[#FAF8F5] dark:bg-slate-800/40 border-b border-[#E2E8F0] dark:border-slate-800"
              >
                {(
                  [
                    { id: 'content', label: ui.tabContent, icon: Type },
                    { id: 'appearance', label: ui.tabStyle, icon: Sparkles },
                    { id: 'paper', label: ui.tabPaper, icon: FileText },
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

            {/* Single-instance Settings Sections */}
            <div className={`${mobileSettingsOpen ? 'block' : 'hidden md:block'} md:space-y-4`}>
              <div
                className={`${
                  mobileTab === 'content' ? 'block' : 'hidden md:block'
                } p-4 md:p-5 md:rounded-2xl md:bg-white md:dark:bg-slate-900 md:border md:border-[#E2E8F0] md:dark:border-slate-800 md:paper-card-shadow`}
              >
                <h2 className="hidden md:flex text-sm font-extrabold text-[#0F1E36] dark:text-white items-center gap-2 mb-3.5 pb-2.5 border-b border-[#F1F5F9] dark:border-slate-800">
                  <Type className="w-4 h-4 text-[#E63946]" />
                  <span>{ui.sectionContent}</span>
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
                  <span>{ui.sectionAppearance}</span>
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
                  <span>{ui.sectionPaperExport}</span>
                </h2>
                {paperControls}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Non-intrusive AdSense Slot */}
      <div className="my-8">
        <AdSlot slotId="letter-tracing-below-tool" format="leaderboard" />
      </div>

      {/* Localized SEO Editorial Guide + 3-Question FAQ Accordion */}
      <section className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <article className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white">
            {seo.guideHeading}
          </h2>
          <div className="mt-3 space-y-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed">
            {seo.guideParagraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </article>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white mb-4">
            {seo.faqHeading}
          </h2>
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {seo.faqs.map((faq, idx) => {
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

      {/* Mobile Sticky Bottom Export Bar (< 768px): Download PDF + PNG + Print (+ compact Print Set badge) */}
      <div
        role="region"
        aria-label={ui.sectionPaperExport}
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B1320]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-slate-800 shadow-[0_-6px_24px_rgba(15,30,54,0.08)] px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-[540px] mx-auto flex items-center gap-2">
          {printSetCount > 0 && onOpenPrintSet && (
            <button
              type="button"
              onClick={onOpenPrintSet}
              aria-label={`Open Print Set (${printSetCount})`}
              className="relative h-11 w-11 rounded-xl bg-[#FFC233] hover:bg-[#FFB703] text-[#0F1E36] flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
            >
              <Layers className="w-4 h-4" strokeWidth={2.5} />
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#0F1E36] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {printSetCount}
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={downloadingPdf || plan.isEmpty}
            onClick={handleDownloadPdf}
            className="flex-1 min-w-0 h-11 px-2.5 sm:px-3.5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span className="truncate">{ui.buildingPdfShort}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span className="truncate">{ui.downloadPdfShort}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={downloadingPng || plan.isEmpty}
            onClick={handleDownloadPng}
            aria-label={ui.downloadPngDesktop}
            className="h-11 px-3 sm:px-3.5 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            {downloadingPng ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#FFB703] shrink-0" />
            ) : (
              <ImageIcon className="w-4 h-4 text-[#FFB703] shrink-0" />
            )}
            <span>PNG</span>
          </button>

          <button
            type="button"
            disabled={printing || plan.isEmpty}
            onClick={handlePrint}
            aria-label={ui.printWorksheet}
            title={ui.printWorksheet}
            className="h-11 px-2.5 sm:px-3 rounded-xl bg-white dark:bg-slate-800 hover:border-[#2A9D8F] border border-[#CBD5E1] dark:border-slate-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-[#0F1E36] dark:text-white text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {printing ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#2A9D8F] shrink-0" />
            ) : (
              <Printer className="w-4 h-4 text-[#2A9D8F] shrink-0" />
            )}
            <span className="hidden xs:inline sm:inline">{ui.printShort}</span>
          </button>
        </div>
      </div>
    </main>
  );
};
