import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignJustify,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Loader2,
  Printer,
  RefreshCw,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { Locale, PaperSize } from '../types';
import { TranslationDictionary } from '../i18n/translations';
import {
  MATH_LANGUAGE_ORDER,
  MATH_LOCALES,
  MathGeneratorFaqItem,
  getMathLocalePack,
  isBuiltInMathTitle,
} from '../data/math-i18n';
import {
  DEFAULT_MATH_CONFIG,
  GRADE_PRESETS,
  MathOperation,
  MathProblemCount,
  MathProblemLayout,
  MathWorksheetConfig,
  generateMathPdfBytes,
  generateMathPngBlob,
  generateMathProblems,
  printMathWorksheet,
  renderMathPageToCanvas,
} from '../utils/math-worksheet-generator';
import { getToolsIndexPath } from '../data/tools-index-i18n';
import { triggerBlobDownload } from '../utils/download-file';
import { AdSlot } from './AdSlot';

export type { MathGeneratorFaqItem };
export const MATH_GENERATOR_FAQS: MathGeneratorFaqItem[] = MATH_LOCALES.en.seo.faqs;

const PROBLEM_COUNTS: MathProblemCount[] = [12, 16, 20, 24, 30];

const OPERATION_ITEMS: { id: MathOperation; symbol: string }[] = [
  { id: 'add', symbol: '+' },
  { id: 'sub', symbol: '−' },
  { id: 'mul', symbol: '×' },
  { id: 'div', symbol: '÷' },
];

interface MathWorksheetGeneratorViewProps {
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
  printSetCount?: number;
  onOpenPrintSet?: () => void;
}

type PreviewTab = 'worksheet' | 'answer-key';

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

export const MathWorksheetGeneratorView: React.FC<MathWorksheetGeneratorViewProps> = ({
  locale,
  t,
  paperSize,
  onChangePaperSize,
  onNavigate,
  printSetCount = 0,
  onOpenPrintSet,
}) => {
  const uiPack = getMathLocalePack(locale);
  const { ui, seo } = uiPack;

  const [config, setConfig] = useState<MathWorksheetConfig>(() => {
    const initialPack = getMathLocalePack(locale);
    return {
      ...DEFAULT_MATH_CONFIG,
      language: locale,
      title: initialPack.printed.defaultTitle,
      paperSize: initialPack.defaultPaperSize,
    };
  });

  const [minDraft, setMinDraft] = useState(String(DEFAULT_MATH_CONFIG.minNumber));
  const [maxDraft, setMaxDraft] = useState(String(DEFAULT_MATH_CONFIG.maxNumber));
  const [previewTab, setPreviewTab] = useState<PreviewTab>('worksheet');
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const userOverrodePaperRef = useRef(false);
  const prevLocaleRef = useRef<Locale>(locale);
  const prevGlobalPaperRef = useRef<PaperSize>(paperSize);

  const applyWorksheetLanguage = (nextLang: Locale) => {
    const nextPack = getMathLocalePack(nextLang);
    setConfig((prev) => ({
      ...prev,
      language: nextLang,
      title: isBuiltInMathTitle(prev.title) ? nextPack.printed.defaultTitle : prev.title,
      paperSize: userOverrodePaperRef.current ? prev.paperSize : nextPack.defaultPaperSize,
    }));
  };

  // Auto-sync worksheet language when active route locale changes
  useEffect(() => {
    if (prevLocaleRef.current !== locale) {
      prevLocaleRef.current = locale;
      applyWorksheetLanguage(locale);
    }
  }, [locale]);

  // Respect explicit header paper-size toggle changes after mount
  useEffect(() => {
    if (prevGlobalPaperRef.current !== paperSize) {
      prevGlobalPaperRef.current = paperSize;
      userOverrodePaperRef.current = true;
      setConfig((prev) => (prev.paperSize === paperSize ? prev : { ...prev, paperSize }));
    }
  }, [paperSize]);

  // Regenerate problems only when mathematical parameters or seed change
  const problems = useMemo(
    () => generateMathProblems(config),
    [
      config.operations,
      config.minNumber,
      config.maxNumber,
      config.noNegatives,
      config.wholeDivisionOnly,
      config.problemCount,
      config.seed,
    ]
  );

  // Render live crisp preview whenever problems, visual layout, language, paper size, or tab changes
  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      renderMathPageToCanvas(
        canvasRef.current,
        problems,
        config,
        previewTab === 'answer-key',
        1280
      );
    };
    draw();
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(draw).catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [problems, config, previewTab]);

  const updateConfig = <K extends keyof MathWorksheetConfig>(
    key: K,
    value: MathWorksheetConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const isMixedAll = config.operations.length === 4;

  const handleToggleOperation = (op: MathOperation) => {
    setConfig((prev) => {
      const exists = prev.operations.includes(op);
      if (exists) {
        if (prev.operations.length <= 1) return prev;
        return { ...prev, operations: prev.operations.filter((item) => item !== op) };
      }
      return { ...prev, operations: [...prev.operations, op] };
    });
  };

  const handleSelectMixed = () => {
    updateConfig('operations', ['add', 'sub', 'mul', 'div']);
  };

  const handleApplyGradePreset = (min: number, max: number) => {
    setMinDraft(String(min));
    setMaxDraft(String(max));
    setConfig((prev) => ({ ...prev, minNumber: min, maxNumber: max }));
  };

  const handleMinInputChange = (raw: string) => {
    setMinDraft(raw);
    if (raw.trim() === '') return;
    const parsed = parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(0, Math.min(999, parsed));
      updateConfig('minNumber', clamped);
    }
  };

  const handleMaxInputChange = (raw: string) => {
    setMaxDraft(raw);
    if (raw.trim() === '') return;
    const parsed = parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(999, parsed));
      updateConfig('maxNumber', clamped);
    }
  };

  const handleNormalizeRangeOnBlur = () => {
    const safeMin = Math.max(0, Math.min(999, config.minNumber));
    const safeMax = Math.max(1, Math.min(999, config.maxNumber));
    const finalMin = Math.min(safeMin, safeMax);
    const finalMax = Math.max(safeMin, safeMax);
    setMinDraft(String(finalMin));
    setMaxDraft(String(finalMax));
    if (finalMin !== config.minNumber || finalMax !== config.maxNumber) {
      setConfig((prev) => ({ ...prev, minNumber: finalMin, maxNumber: finalMax }));
    }
  };

  const handleGenerateNewProblems = () => {
    const nextSeed = Math.floor(Math.random() * 2147483646) + 1;
    updateConfig('seed', nextSeed);
  };

  const handlePaperSizeSwitch = (nextSize: PaperSize) => {
    userOverrodePaperRef.current = true;
    prevGlobalPaperRef.current = nextSize;
    updateConfig('paperSize', nextSize);
    onChangePaperSize(nextSize);
  };

  const handleResetDefaults = () => {
    const activePack = getMathLocalePack(locale);
    const nextSeed = Math.floor(Math.random() * 2147483646) + 1;
    userOverrodePaperRef.current = false;
    setConfig({
      ...DEFAULT_MATH_CONFIG,
      language: locale,
      title: activePack.printed.defaultTitle,
      paperSize: activePack.defaultPaperSize,
      seed: nextSeed,
    });
    setMinDraft(String(DEFAULT_MATH_CONFIG.minNumber));
    setMaxDraft(String(DEFAULT_MATH_CONFIG.maxNumber));
    setPreviewTab('worksheet');
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const pdfBytes = await generateMathPdfBytes(problems, config);
      const safeSlug = toSafeFilenameSlug(config.title, 'math-practice-worksheet');
      const fileName = `clorzilla-${safeSlug}-${config.problemCount}q-${config.paperSize}.pdf`;
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      triggerBlobDownload(blob, fileName);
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
      const showAnswerKey = previewTab === 'answer-key';
      const blob = await generateMathPngBlob(problems, config, showAnswerKey);
      const safeSlug = toSafeFilenameSlug(config.title, 'math-worksheet');
      const viewSuffix = showAnswerKey ? 'answer-key' : 'worksheet';
      const fileName = `clorzilla-${safeSlug}-${viewSuffix}.png`;
      triggerBlobDownload(blob, fileName);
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
      const pagesToPrint = config.includeAnswerKey
        ? [false, true]
        : [previewTab === 'answer-key'];
      await printMathWorksheet(problems, config, pagesToPrint);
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

  const hasSub = config.operations.includes('sub');
  const hasDiv = config.operations.includes('div');
  const worksheetPack = getMathLocalePack(config.language);

  const toolsIndexHref = getToolsIndexPath(locale);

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
          {ui.breadcrumbHome}
        </a>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <a
          href={toolsIndexHref}
          onClick={(e) => handleAnchorNav(e, toolsIndexHref)}
          className="text-[#475569] dark:text-slate-300 hover:text-[#E63946] transition-colors shrink-0"
        >
          {ui.breadcrumbTools}
        </a>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#0F1E36] dark:text-white font-bold truncate">
          {ui.breadcrumbCurrent}
        </span>
      </nav>

      {/* Clean Header */}
      <header className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F1E36] dark:text-white leading-tight">
            {ui.h1}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
            {ui.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="self-start sm:self-auto h-9 px-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#2A9D8F] text-xs font-bold text-[#475569] dark:text-slate-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{ui.resetDefaults}</span>
        </button>
      </header>

      {/* Main Responsive Grid */}
      <section
        aria-label={ui.studioAria}
        className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-start"
      >
        {/* LEFT COLUMN (7–8 cols): Live A4 / US Letter Preview */}
        <div className="md:col-span-7 lg:col-span-8 md:sticky md:top-20">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 paper-card-shadow">
            {/* Top Preview Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 mb-3 border-b border-[#F1F5F9] dark:border-slate-800">
              <div
                role="tablist"
                aria-label={ui.studioAria}
                className="inline-flex items-center rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 p-1 gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'worksheet'}
                  onClick={() => setPreviewTab('worksheet')}
                  className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    previewTab === 'worksheet'
                      ? 'bg-[#0F1E36] text-white shadow-xs'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>{ui.tabWorksheet}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'answer-key'}
                  onClick={() => setPreviewTab('answer-key')}
                  className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    previewTab === 'answer-key'
                      ? 'bg-[#E63946] text-white shadow-xs'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>{ui.tabAnswerKey}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-[#64748B] dark:text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                <span className="tabular-nums">
                  {config.paperSize === 'a4' ? 'A4' : t.pack.usLetter} · 300 DPI ·{' '}
                  {problems.length} {ui.problemsUnit}
                </span>
              </div>
            </div>

            {/* Paper Preview Stage */}
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1320] border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                aria-label={
                  previewTab === 'answer-key' ? ui.previewAriaAnswerKey : ui.previewAriaWorksheet
                }
                className={`block max-w-full w-auto h-auto max-h-[48vh] sm:max-h-[58vh] ${
                  printSetCount > 0 ? 'md:max-h-[64vh] xl:max-h-[68vh]' : 'md:max-h-[78vh]'
                } bg-white rounded-lg border border-[#E2E8F0] shadow-[0_6px_24px_rgba(15,30,54,0.08)]`}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4–5 cols): Clean Settings Panel */}
        <div className="md:col-span-5 lg:col-span-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 paper-card-shadow overflow-hidden">
            {/* Panel Header: Collapsible Toggle on Mobile, Static Heading on Desktop */}
            <button
              type="button"
              onClick={() => setMobileSettingsOpen((v) => !v)}
              aria-expanded={mobileSettingsOpen}
              className="md:hidden w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#FAF8F5] dark:bg-slate-800/60 border-b border-[#E2E8F0] dark:border-slate-800 cursor-pointer"
            >
              <span className="flex items-center gap-2 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                <Sliders className="w-4 h-4 text-[#2A9D8F]" />
                <span>{ui.settingsHeading}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] transition-transform ${
                  mobileSettingsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div className="hidden md:flex items-center justify-between px-5 py-3.5 bg-[#FAF8F5] dark:bg-slate-800/50 border-b border-[#E2E8F0] dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                <Calculator className="w-4 h-4 text-[#2A9D8F]" />
                <span>{ui.settingsHeading}</span>
              </div>
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                {config.minNumber}–{config.maxNumber}
              </span>
            </div>

            <div className={mobileSettingsOpen ? 'block' : 'hidden md:block'}>
              <div className="p-4 sm:p-5 space-y-4">
                {/* 0. Worksheet Language Selector */}
                <div>
                  <label
                    htmlFor="math-language-select"
                    className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>{ui.worksheetLanguageLabel}</span>
                  </label>
                  <select
                    id="math-language-select"
                    value={config.language}
                    onChange={(e) => applyWorksheetLanguage(e.target.value as Locale)}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] cursor-pointer"
                  >
                    {MATH_LANGUAGE_ORDER.map((langCode) => (
                      <option key={langCode} value={langCode}>
                        {MATH_LOCALES[langCode].nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 1. Worksheet Title + Name, Date & Score Toggle */}
                <div className="space-y-2.5">
                  <div>
                    <label
                      htmlFor="math-title-input"
                      className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
                    >
                      {ui.worksheetTitleLabel}
                    </label>
                    <input
                      id="math-title-input"
                      type="text"
                      maxLength={80}
                      value={config.title}
                      onChange={(e) => updateConfig('title', e.target.value)}
                      placeholder={worksheetPack.printed.defaultTitle}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-semibold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none leading-snug">
                    <input
                      type="checkbox"
                      checked={config.showNameDateScore}
                      onChange={(e) => updateConfig('showNameDateScore', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F] shrink-0"
                    />
                    <span className="tabular-nums">
                      {ui.showNameDateScorePrefix} (___ / {config.problemCount})
                    </span>
                  </label>
                </div>

                {/* 2. Operation Selector (Multi-select + Mixed) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                    <span className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200">
                      {ui.operationsLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                      {ui.operationsHint}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-1.5">
                    {OPERATION_ITEMS.map((item) => {
                      const active = config.operations.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleToggleOperation(item.id)}
                          className={`h-10 px-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-between gap-1.5 transition-all cursor-pointer min-w-0 ${
                            active
                              ? 'bg-[#0F1E36] text-white border-[#0F1E36] shadow-xs'
                              : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                          }`}
                        >
                          <span className="truncate">{ui.operations[item.id]}</span>
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-sm font-black shrink-0 ${
                              active
                                ? 'bg-white/15 text-[#FFB703]'
                                : 'bg-white dark:bg-slate-700 text-[#0F1E36] dark:text-slate-200'
                            }`}
                          >
                            {item.symbol}
                          </span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      aria-pressed={isMixedAll}
                      onClick={handleSelectMixed}
                      className={`col-span-2 md:col-span-1 lg:col-span-2 h-10 px-2.5 rounded-xl border text-[11px] lg:text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        isMixedAll
                          ? 'bg-[#2A9D8F] text-white border-[#2A9D8F] shadow-xs'
                          : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                      }`}
                    >
                      <span>{ui.mixedLabel}</span>
                    </button>
                  </div>
                </div>

                {/* 3. Quick Grade / Range Presets + Custom Min / Max */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200">
                    {ui.gradeRangeLabel}
                  </span>

                  <div className="grid grid-cols-2 gap-1.5">
                    {GRADE_PRESETS.map((preset) => {
                      const active =
                        config.minNumber === preset.min && config.maxNumber === preset.max;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleApplyGradePreset(preset.min, preset.max)}
                          className={`min-w-0 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0F1E36] text-white border-[#0F1E36] shadow-xs'
                              : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                          }`}
                        >
                          <div className="text-xs font-extrabold leading-tight truncate">
                            {ui.gradePresets[preset.id]}
                          </div>
                          <div
                            className={`text-[11px] font-semibold mt-0.5 tabular-nums truncate ${
                              active ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {ui.numbersPrefix} {preset.rangeLabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                    <div>
                      <label
                        htmlFor="math-min-input"
                        className="block text-[11px] font-bold text-[#475569] dark:text-slate-300 mb-1"
                      >
                        {ui.minNumberLabel}
                      </label>
                      <input
                        id="math-min-input"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={999}
                        value={minDraft}
                        onChange={(e) => handleMinInputChange(e.target.value)}
                        onBlur={handleNormalizeRangeOnBlur}
                        className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="math-max-input"
                        className="block text-[11px] font-bold text-[#475569] dark:text-slate-300 mb-1"
                      >
                        {ui.maxNumberLabel}
                      </label>
                      <input
                        id="math-max-input"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={999}
                        value={maxDraft}
                        onChange={(e) => handleMaxInputChange(e.target.value)}
                        onBlur={handleNormalizeRangeOnBlur}
                        className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Smart Kid-Friendly Rules (Default ON) */}
                <div className="rounded-xl bg-[#FAF8F5] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-700/80 p-3 space-y-2.5">
                  <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200">
                    {ui.kidFriendlyRulesLabel}
                  </span>

                  <label
                    className={`flex items-start gap-2.5 text-xs font-semibold cursor-pointer select-none ${
                      hasSub
                        ? 'text-[#1E293B] dark:text-slate-200'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={config.noNegatives}
                      onChange={(e) => updateConfig('noNegatives', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F] shrink-0"
                    />
                    <span>
                      <strong className="font-extrabold">{ui.ruleSubTitle}</strong> {ui.ruleSubDesc}
                    </span>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 text-xs font-semibold cursor-pointer select-none ${
                      hasDiv
                        ? 'text-[#1E293B] dark:text-slate-200'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={config.wholeDivisionOnly}
                      onChange={(e) => updateConfig('wholeDivisionOnly', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F] shrink-0"
                    />
                    <span>
                      <strong className="font-extrabold">{ui.ruleDivTitle}</strong> {ui.ruleDivDesc}
                    </span>
                  </label>
                </div>

                {/* 5. Problem Count Selector */}
                <div>
                  <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                    {ui.problemCountLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={ui.problemCountLabel}
                    className="grid grid-cols-5 gap-1.5"
                  >
                    {PROBLEM_COUNTS.map((cnt) => {
                      const active = config.problemCount === cnt;
                      return (
                        <button
                          key={cnt}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateConfig('problemCount', cnt)}
                          className={`h-10 rounded-xl border text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                              : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                          }`}
                        >
                          {cnt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6. Problem Layout Toggle: Vertical vs Horizontal */}
                <div>
                  <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                    {ui.problemLayoutLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={ui.problemLayoutLabel}
                    className="grid grid-cols-2 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
                  >
                    {(
                      [
                        { id: 'vertical', label: ui.layoutVertical, icon: LayoutGrid },
                        { id: 'horizontal', label: ui.layoutHorizontal, icon: AlignJustify },
                      ] as {
                        id: MathProblemLayout;
                        label: string;
                        icon: typeof LayoutGrid;
                      }[]
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = config.layout === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateConfig('layout', opt.id)}
                          className={`min-w-0 h-10 px-1.5 rounded-lg text-[11px] lg:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap truncate ${
                            active
                              ? 'bg-[#0F1E36] text-white shadow-xs'
                              : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 7. Prominent Generate New Problems Button */}
                <button
                  type="button"
                  onClick={handleGenerateNewProblems}
                  className="w-full h-11 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] active:scale-[0.99] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 shrink-0" />
                  <span>{ui.generateNewProblems}</span>
                </button>
              </div>

              {/* 8. Paper Format & Export Footer */}
              <div className="px-4 sm:px-5 py-4 bg-[#FAF8F5] dark:bg-slate-800/40 border-t border-[#E2E8F0] dark:border-slate-800 space-y-3">
                <div>
                  <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                    {ui.paperFormatLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={ui.paperFormatLabel}
                    className="grid grid-cols-2 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
                  >
                    <button
                      type="button"
                      aria-pressed={config.paperSize === 'letter'}
                      onClick={() => handlePaperSizeSwitch('letter')}
                      className={`h-9 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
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
                      className={`h-9 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        config.paperSize === 'a4'
                          ? 'bg-[#0F1E36] text-white shadow-xs'
                          : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                      }`}
                    >
                      A4
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={config.includeAnswerKey}
                    onChange={(e) => updateConfig('includeAnswerKey', e.target.checked)}
                    className="w-4 h-4 rounded border-[#CBD5E1] text-[#E63946] focus:ring-[#E63946] cursor-pointer accent-[#E63946]"
                  />
                  <span>{ui.includeAnswerKeyLabel}</span>
                </label>

                <div className="hidden md:flex flex-col gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={downloadingPdf}
                    onClick={handleDownloadPdf}
                    className="w-full h-12 px-3 lg:px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-xs lg:text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    {downloadingPdf ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>{ui.buildingPdfLabel}</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 shrink-0" />
                        <span>
                          {ui.downloadPdfLabel} (
                          {config.paperSize === 'a4' ? 'A4' : t.pack.usLetter})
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
                        <span>{ui.savingPngLabel}</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                        <span>{ui.downloadPngLabel}</span>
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
                        <span>{ui.preparingPrintLabel}</span>
                      </>
                    ) : (
                      <>
                        <Printer className="w-4 h-4 text-[#FFB703] shrink-0" />
                        <span>{ui.printLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Non-intrusive AdSense Slot */}
      <div className="my-8">
        <AdSlot slotId="math-generator-below-tool" format="leaderboard" />
      </div>

      {/* Localized SEO Editorial Guide + 4-Question FAQ */}
      <section className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <article className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white">
            {ui.guideHeading}
          </h2>
          <div className="mt-3 space-y-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed">
            {ui.guideParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </article>

        {/* Localized 4-Question FAQ Accordion */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white mb-4">
            {ui.faqHeading}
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

      {/* Mobile Sticky Bottom Action Bar (< 768px): [Print Set] + New + Download PDF + PNG + Print */}
      <div
        role="region"
        aria-label={ui.mobileRegionAria}
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B1320]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-slate-800 shadow-[0_-6px_24px_rgba(15,30,54,0.08)] px-2.5 sm:px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-[540px] mx-auto flex items-center gap-1.5">
          {printSetCount > 0 && onOpenPrintSet && (
            <button
              type="button"
              aria-label={`${t.printTray.title} (${printSetCount})`}
              title={`${t.printTray.title} (${printSetCount})`}
              onClick={onOpenPrintSet}
              className="shrink-0 relative w-11 h-11 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-[#0F1E36] dark:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[#E63946]" />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E63946] text-white text-[10px] font-black flex items-center justify-center tabular-nums">
                {printSetCount}
              </span>
            </button>
          )}

          <button
            type="button"
            aria-label={ui.mobileAriaNew}
            onClick={handleGenerateNewProblems}
            className="shrink-0 h-11 px-2.5 sm:px-3 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] active:scale-[0.99] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.mobileNew}</span>
          </button>

          <button
            type="button"
            disabled={downloadingPdf}
            onClick={handleDownloadPdf}
            className="flex-1 min-w-0 h-11 px-2 sm:px-3.5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span className="truncate">{ui.mobileBuildingPdf}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span className="truncate">{ui.mobileDownloadPdf}</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={ui.mobileAriaPng}
            disabled={downloadingPng}
            onClick={handleDownloadPng}
            className="shrink-0 h-11 px-2.5 sm:px-3.5 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] active:scale-[0.99] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPng ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#FFB703] shrink-0" />
            ) : (
              <ImageIcon className="w-4 h-4 text-[#FFB703] shrink-0" />
            )}
            <span>{ui.mobilePng}</span>
          </button>

          <button
            type="button"
            aria-label={ui.printLabel}
            title={ui.printLabel}
            disabled={printing}
            onClick={handlePrint}
            className="shrink-0 h-11 w-11 sm:w-auto sm:px-3 rounded-xl bg-white dark:bg-slate-800 hover:border-[#2A9D8F] border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-65 text-[#0F1E36] dark:text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {printing ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#E63946] shrink-0" />
            ) : (
              <Printer className="w-4 h-4 text-[#0F1E36] dark:text-[#FFB703] shrink-0" />
            )}
            <span className="hidden sm:inline">{ui.printLabel}</span>
          </button>
        </div>
      </div>
    </main>
  );
};
