import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Printer,
  RotateCcw,
  Ruler,
  Sliders,
} from 'lucide-react';
import { Locale, PaperSize } from '../types';
import { TranslationDictionary } from '../i18n/translations';
import {
  LINED_PAPER_LANGUAGE_ORDER,
  LINED_PAPER_LOCALES,
  LinedPaperFaqItem,
  getLinedPaperLocalePack,
} from '../data/lined-paper-i18n';
import {
  DEFAULT_LINED_PAPER_CONFIG,
  LINED_PAPER_TEMPLATES,
  LinedPageCount,
  LinedPaperConfig,
  LinedPaperOrientation,
  LinedPaperSize,
  LinedPaperTemplateId,
  PX_PER_MM_96DPI,
  generateLinedPaperPdfBytes,
  generateLinedPaperPngBlob,
  getPhysicalPaperDimensions,
  getTemplateMeta,
  printLinedPaper,
  renderLinedPaperToCanvas,
} from '../utils/lined-paper-generator';
import { getToolsIndexPath } from '../data/tools-index-i18n';
import { triggerBlobDownload } from '../utils/download-file';
import { AdSlot } from './AdSlot';

export type { LinedPaperFaqItem };
export const LINED_PAPER_FAQS: LinedPaperFaqItem[] = LINED_PAPER_LOCALES.en.seo.faqs;

const LINE_COLOR_SWATCHES = ['#BDD8F6', '#94B8E5', '#94A3B8', '#5EA382', '#334155', '#000000'];
const MARGIN_COLOR_SWATCHES = ['#F299A1', '#E63946', '#475569', '#2A7B5B', '#94B8E5', '#0F1E36'];
const PAGE_COUNTS: LinedPageCount[] = [1, 2, 3, 5, 10];

interface LinedPaperGeneratorViewProps {
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
  printSetCount?: number;
  onOpenPrintSet?: () => void;
}

export const LinedPaperGeneratorView: React.FC<LinedPaperGeneratorViewProps> = ({
  locale,
  t,
  paperSize,
  onChangePaperSize,
  onNavigate,
  printSetCount = 0,
  onOpenPrintSet,
}) => {
  const uiPack = getLinedPaperLocalePack(locale);
  const { ui, seo } = uiPack;

  const [config, setConfig] = useState<LinedPaperConfig>(() => {
    const initialPack = getLinedPaperLocalePack(locale);
    return {
      ...DEFAULT_LINED_PAPER_CONFIG,
      language: locale,
      paperSize: initialPack.defaultPaperSize,
    };
  });

  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const userOverrodePaperRef = useRef(false);
  const prevLocaleRef = useRef<Locale>(locale);
  const prevGlobalPaperRef = useRef<PaperSize>(paperSize);

  const applySheetLanguage = (nextLang: Locale) => {
    const nextPack = getLinedPaperLocalePack(nextLang);
    setConfig((prev) => ({
      ...prev,
      language: nextLang,
      paperSize: userOverrodePaperRef.current ? prev.paperSize : nextPack.defaultPaperSize,
    }));
  };

  // Auto-sync sheet language when active route locale changes
  useEffect(() => {
    if (prevLocaleRef.current !== locale) {
      prevLocaleRef.current = locale;
      applySheetLanguage(locale);
    }
  }, [locale]);

  // Respect explicit global header paper toggle when switching between A4 and US Letter
  useEffect(() => {
    if (prevGlobalPaperRef.current !== paperSize) {
      prevGlobalPaperRef.current = paperSize;
      userOverrodePaperRef.current = true;
      setConfig((prev) => {
        if (prev.paperSize === 'legal') return prev;
        return prev.paperSize === paperSize ? prev : { ...prev, paperSize };
      });
    }
  }, [paperSize]);

  const templateMeta = getTemplateMeta(config.template);
  const localizedTemplate = uiPack.templates[config.template];
  const sheetPack = getLinedPaperLocalePack(config.language);
  const physicalDims = getPhysicalPaperDimensions(config.paperSize, config.orientation);

  // Render crisp real-time canvas preview whenever any setting changes
  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      renderLinedPaperToCanvas(canvasRef.current, config, 1600, 1, config.pageCount);
    };
    draw();
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(draw).catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [config]);

  const updateConfig = <K extends keyof LinedPaperConfig>(
    key: K,
    value: LinedPaperConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectTemplate = (templateId: LinedPaperTemplateId) => {
    const meta = getTemplateMeta(templateId);
    setConfig((prev) => ({
      ...prev,
      template: templateId,
      spacingMm: meta.defaultSpacingMm,
      marginOffsetPx: meta.defaultMarginOffsetPx,
      lineColor: meta.defaultLineColor,
      marginColor: meta.defaultMarginColor,
    }));
  };

  const handlePaperSizeSelect = (nextSize: LinedPaperSize) => {
    userOverrodePaperRef.current = true;
    updateConfig('paperSize', nextSize);
    if (nextSize === 'a4' || nextSize === 'letter') {
      prevGlobalPaperRef.current = nextSize;
      onChangePaperSize(nextSize);
    }
  };

  const handleResetDefaults = () => {
    const activePack = getLinedPaperLocalePack(locale);
    userOverrodePaperRef.current = false;
    setConfig({
      ...DEFAULT_LINED_PAPER_CONFIG,
      language: locale,
      paperSize: activePack.defaultPaperSize,
    });
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const pdfBytes = await generateLinedPaperPdfBytes(config);
      const fileName = `clorzilla-${config.template}-${config.paperSize}-${config.orientation}-${config.pageCount}p.pdf`;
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
      const pngBlob = await generateLinedPaperPngBlob(config);
      const fileName = `clorzilla-${config.template}-${config.paperSize}-${config.orientation}-300dpi.png`;
      triggerBlobDownload(pngBlob, fileName);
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
      await printLinedPaper(config);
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

  const spacingPx96 = Math.round(config.spacingMm * PX_PER_MM_96DPI);
  const marginMm = (config.marginOffsetPx / PX_PER_MM_96DPI).toFixed(1);
  const paperDisplayLabel =
    config.paperSize === 'a4'
      ? 'A4'
      : config.paperSize === 'legal'
      ? ui.paperSizeLegal
      : t.pack.usLetter;

  const previewAspectStyle = {
    aspectRatio: `${physicalDims.widthMm} / ${physicalDims.heightMm}`,
  };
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
        {/* RIGHT ON DESKTOP (7–8 cols) / TOP ON MOBILE: Crisp Real-Time LIVE PREVIEW */}
        <div className="order-1 md:order-2 md:col-span-7 lg:col-span-8 md:sticky md:top-20">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 paper-card-shadow">
            {/* Top Preview Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F1F5F9] dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#0F1E36] dark:text-white">
                <FileText className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                <span>{ui.livePreviewLabel}</span>
                <span className="text-[#94A3B8]" aria-hidden="true">
                  ·
                </span>
                <span className="font-bold text-[#475569] dark:text-slate-300 truncate max-w-[200px] sm:max-w-none">
                  {localizedTemplate.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                <span>
                  {paperDisplayLabel} ({Math.round(physicalDims.widthMm)}×
                  {Math.round(physicalDims.heightMm)} mm) · {ui.vectorPdfTag} ·{' '}
                  {config.pageCount}{' '}
                  {config.pageCount === 1 ? ui.pageSingular : ui.pagePlural}
                </span>
              </div>
            </div>

            {/* Paper Preview Stage */}
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B1320] border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                style={previewAspectStyle}
                aria-label={`${localizedTemplate.label} ${ui.previewAriaSuffix}`}
                className={`block max-w-full w-auto h-auto max-h-[50vh] sm:max-h-[58vh] ${
                  printSetCount > 0 ? 'md:max-h-[64vh] xl:max-h-[68vh]' : 'md:max-h-[78vh] xl:max-h-[82vh]'
                } bg-white rounded-lg border border-[#E2E8F0] shadow-[0_6px_24px_rgba(15,30,54,0.08)]`}
              />
            </div>
          </div>
        </div>

        {/* LEFT ON DESKTOP (4–5 cols) / BELOW PREVIEW ON MOBILE: Clean Settings Panel */}
        <div className="order-2 md:order-1 md:col-span-5 lg:col-span-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 paper-card-shadow overflow-hidden">
            {/* Mobile Collapsible Header */}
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

            {/* Desktop Static Panel Heading */}
            <div className="hidden md:flex items-center justify-between px-5 py-3.5 bg-[#FAF8F5] dark:bg-slate-800/50 border-b border-[#E2E8F0] dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                <Ruler className="w-4 h-4 text-[#2A9D8F]" />
                <span>{ui.settingsHeading}</span>
              </div>
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                {ui.scaleBadge}
              </span>
            </div>

            <div className={mobileSettingsOpen ? 'block' : 'hidden md:block'}>
              <div className="p-4 sm:p-5 space-y-4">
                {/* 0. Sheet Language Selector */}
                <div>
                  <label
                    htmlFor="lined-language-select"
                    className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>{ui.worksheetLanguageLabel}</span>
                  </label>
                  <select
                    id="lined-language-select"
                    value={config.language}
                    onChange={(e) => applySheetLanguage(e.target.value as Locale)}
                    className="w-full h-11 md:h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] cursor-pointer"
                  >
                    {LINED_PAPER_LANGUAGE_ORDER.map((langCode) => (
                      <option key={langCode} value={langCode}>
                        {LINED_PAPER_LOCALES[langCode].nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 1. Paper Template Dropdown */}
                <div>
                  <label
                    htmlFor="lined-template-select"
                    className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
                  >
                    {ui.templateLabel}
                  </label>
                  <select
                    id="lined-template-select"
                    value={config.template}
                    onChange={(e) =>
                      handleSelectTemplate(e.target.value as LinedPaperTemplateId)
                    }
                    className="w-full h-11 md:h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] cursor-pointer"
                  >
                    {LINED_PAPER_TEMPLATES.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {uiPack.templates[tpl.id].label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                    {localizedTemplate.bestFor}
                  </p>
                </div>

                {/* 2. Paper Size (A4, US Letter, US Legal) & Orientation */}
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.paperSizeLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={ui.paperSizeLabel}
                      className="grid grid-cols-3 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
                    >
                      {(
                        [
                          { id: 'a4', label: 'A4' },
                          { id: 'letter', label: t.pack.usLetter },
                          { id: 'legal', label: ui.paperSizeLegal },
                        ] as { id: LinedPaperSize; label: string }[]
                      ).map((opt) => {
                        const active = config.paperSize === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handlePaperSizeSelect(opt.id)}
                            className={`min-w-0 h-10 px-1 rounded-lg text-[11px] lg:text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap truncate ${
                              active
                                ? 'bg-[#0F1E36] text-white shadow-xs'
                                : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.orientationLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={ui.orientationLabel}
                      className="grid grid-cols-2 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
                    >
                      {(
                        [
                          { id: 'portrait', label: ui.orientationPortrait },
                          { id: 'landscape', label: ui.orientationLandscape },
                        ] as { id: LinedPaperOrientation; label: string }[]
                      ).map((opt) => {
                        const active = config.orientation === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => updateConfig('orientation', opt.id)}
                            className={`h-10 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#0F1E36] text-white shadow-xs'
                                : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. Line Spacing / Grid Size & Margin Offset Sliders */}
                <div className="space-y-3.5 pt-1">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1">
                      <label htmlFor="lined-spacing-slider">
                        {localizedTemplate.spacingControlLabel}
                      </label>
                      <span className="text-[#2A9D8F] tabular-nums shrink-0">
                        {config.spacingMm.toFixed(1)} mm ({spacingPx96} px)
                      </span>
                    </div>
                    <input
                      id="lined-spacing-slider"
                      type="range"
                      min={templateMeta.minSpacingMm}
                      max={templateMeta.maxSpacingMm}
                      step={templateMeta.stepMm}
                      value={config.spacingMm}
                      onChange={(e) => updateConfig('spacingMm', Number(e.target.value))}
                      className="w-full h-2 rounded-lg bg-[#E2E8F0] dark:bg-slate-700 accent-[#2A9D8F] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1">
                      <label htmlFor="lined-margin-slider">{ui.marginOffsetLabel}</label>
                      <span className="text-[#2A9D8F] tabular-nums shrink-0">
                        {config.marginOffsetPx === 0
                          ? ui.marginHidden
                          : `${config.marginOffsetPx} px (${marginMm} mm)`}
                      </span>
                    </div>
                    <input
                      id="lined-margin-slider"
                      type="range"
                      min={0}
                      max={250}
                      step={5}
                      value={config.marginOffsetPx}
                      onChange={(e) => updateConfig('marginOffsetPx', Number(e.target.value))}
                      className="w-full h-2 rounded-lg bg-[#E2E8F0] dark:bg-slate-700 accent-[#2A9D8F] cursor-pointer"
                    />
                    <p className="mt-1 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      {ui.marginHint}
                    </p>
                  </div>
                </div>

                {/* 4. Line Color & Margin Color Pickers */}
                <div className="space-y-3 pt-1 border-t border-[#F1F5F9] dark:border-slate-800">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="lined-line-color"
                        className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
                      >
                        {ui.lineColorLabel}
                      </label>
                      <span className="text-[11px] font-mono text-[#64748B] dark:text-slate-400 uppercase">
                        {config.lineColor}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {LINE_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={`line-${hex}`}
                          type="button"
                          aria-label={`${ui.lineColorLabel} ${hex}`}
                          onClick={() => updateConfig('lineColor', hex)}
                          style={{ backgroundColor: hex }}
                          className={`w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform ${
                            config.lineColor.toLowerCase() === hex.toLowerCase()
                              ? 'border-[#FFB703] scale-110 shadow-sm'
                              : 'border-white dark:border-slate-700'
                          }`}
                        />
                      ))}
                      <input
                        id="lined-line-color"
                        type="color"
                        value={config.lineColor}
                        onChange={(e) => updateConfig('lineColor', e.target.value)}
                        className="w-8 h-8 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-transparent cursor-pointer p-0.5"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="lined-margin-color"
                        className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
                      >
                        {ui.marginColorLabel}
                      </label>
                      <span className="text-[11px] font-mono text-[#64748B] dark:text-slate-400 uppercase">
                        {config.marginColor}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {MARGIN_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={`margin-${hex}`}
                          type="button"
                          aria-label={`${ui.marginColorLabel} ${hex}`}
                          onClick={() => updateConfig('marginColor', hex)}
                          style={{ backgroundColor: hex }}
                          className={`w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform ${
                            config.marginColor.toLowerCase() === hex.toLowerCase()
                              ? 'border-[#FFB703] scale-110 shadow-sm'
                              : 'border-white dark:border-slate-700'
                          }`}
                        />
                      ))}
                      <input
                        id="lined-margin-color"
                        type="color"
                        value={config.marginColor}
                        onChange={(e) => updateConfig('marginColor', e.target.value)}
                        className="w-8 h-8 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-transparent cursor-pointer p-0.5"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Optional Header, Footer & Multi-Page Controls */}
                <div className="space-y-3 pt-2 border-t border-[#F1F5F9] dark:border-slate-800">
                  <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200">
                    {ui.headerFooterPagesHeading}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="lined-left-header"
                        className="block text-[11px] font-bold text-[#475569] dark:text-slate-300 mb-1"
                      >
                        {ui.leftHeaderLabel}
                      </label>
                      <input
                        id="lined-left-header"
                        type="text"
                        maxLength={50}
                        value={config.leftHeader}
                        onChange={(e) => updateConfig('leftHeader', e.target.value)}
                        placeholder={sheetPack.ui.leftHeaderPlaceholder}
                        className="w-full h-10 md:h-9 px-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-xs font-semibold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="lined-right-header"
                        className="block text-[11px] font-bold text-[#475569] dark:text-slate-300 mb-1"
                      >
                        {ui.rightHeaderLabel}
                      </label>
                      <input
                        id="lined-right-header"
                        type="text"
                        maxLength={50}
                        value={config.rightHeader}
                        onChange={(e) => updateConfig('rightHeader', e.target.value)}
                        placeholder={sheetPack.ui.rightHeaderPlaceholder}
                        className="w-full h-10 md:h-9 px-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-xs font-semibold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lined-footer-text"
                      className="block text-[11px] font-bold text-[#475569] dark:text-slate-300 mb-1"
                    >
                      {ui.footerTextLabel}
                    </label>
                    <input
                      id="lined-footer-text"
                      type="text"
                      maxLength={80}
                      value={config.footerText}
                      onChange={(e) => updateConfig('footerText', e.target.value)}
                      placeholder={sheetPack.ui.footerTextPlaceholder}
                      className="w-full h-10 md:h-9 px-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-xs font-semibold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={config.includePageNumbers}
                      onChange={(e) => updateConfig('includePageNumbers', e.target.checked)}
                      className="w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F]"
                    />
                    <span>{ui.includePageNumbersLabel}</span>
                  </label>

                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.pageCountLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={ui.pageCountLabel}
                      className="grid grid-cols-5 gap-1.5"
                    >
                      {PAGE_COUNTS.map((cnt) => {
                        const active = config.pageCount === cnt;
                        return (
                          <button
                            key={cnt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => updateConfig('pageCount', cnt)}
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
                </div>
              </div>

              {/* Desktop Export Actions Footer */}
              <div className="hidden md:block px-4 sm:px-5 py-4 bg-[#FAF8F5] dark:bg-slate-800/40 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={handleDownloadPdf}
                  className="flex w-full h-12 px-3 lg:px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-xs lg:text-sm font-extrabold items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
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
                        {ui.downloadPdfLabel} ({config.pageCount}{' '}
                        {config.pageCount === 1 ? ui.pageSingular : ui.pagePlural})
                      </span>
                    </>
                  )}
                </button>

                <div className="flex flex-col gap-2">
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
                    className="flex w-full h-11 px-3 lg:px-4 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] disabled:opacity-65 text-white text-xs lg:text-sm font-extrabold items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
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
        <AdSlot slotId="lined-paper-below-tool" format="leaderboard" />
      </div>

      {/* Localized SEO Comparison Table + Printing Guide + 5-Question FAQ */}
      <section className="mt-8 sm:mt-12 space-y-6 sm:space-y-8">
        {/* Clean Template Comparison Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white">
                {ui.comparisonHeading}
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                {ui.comparisonSubtitle}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-slate-800 text-[11px] sm:text-xs font-extrabold text-[#64748B] dark:text-slate-400">
                  <th className="py-2.5 pr-3 sm:pr-4">{ui.tableColTemplate}</th>
                  <th className="py-2.5 px-2.5 sm:px-4 whitespace-nowrap">{ui.tableColSpacing}</th>
                  <th className="py-2.5 pl-2.5 sm:pl-4">{ui.tableColBestFor}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] dark:divide-slate-800/80">
                {LINED_PAPER_TEMPLATES.map((tpl) => {
                  const isSelected = config.template === tpl.id;
                  const tplCopy = uiPack.templates[tpl.id];
                  return (
                    <tr
                      key={tpl.id}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-[#2A9D8F]/8 dark:bg-[#2A9D8F]/15'
                          : 'hover:bg-[#FAF8F5] dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-2.5 sm:py-3 pr-3 sm:pr-4 font-bold text-[#0F1E36] dark:text-white sm:whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectTemplate(tpl.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-left hover:text-[#E63946] transition-colors cursor-pointer"
                        >
                          {tplCopy.label}
                        </button>
                      </td>
                      <td className="py-2.5 sm:py-3 px-2.5 sm:px-4 font-semibold text-[#2A9D8F] dark:text-[#6FD8C8] tabular-nums whitespace-nowrap">
                        {tplCopy.spacingLabel}
                      </td>
                      <td className="py-2.5 sm:py-3 pl-2.5 sm:pl-4 text-[#475569] dark:text-slate-300">
                        {tplCopy.bestFor}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* How to Print at Actual Size (100%) Tip + 5-Question FAQ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <article className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow self-start">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white">
              {ui.printGuideHeading}
            </h2>
            <div className="mt-3 space-y-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed">
              <p>{ui.printGuideIntro}</p>
              <ol className="list-decimal pl-5 space-y-2 text-sm">
                {ui.printGuideSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </article>

          {/* 5-Question Localized FAQ Accordion (mirrors FAQPage JSON-LD schema) */}
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-7 paper-card-shadow">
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
        </div>
      </section>

      {/* Mobile Sticky Bottom Action Bar (< 768px): [Print Set] + Download PDF + Download PNG + Print */}
      <div
        role="region"
        aria-label={ui.mobileRegionAria}
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B1320]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-slate-800 shadow-[0_-6px_24px_rgba(15,30,54,0.08)] px-2.5 sm:px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-[540px] mx-auto flex items-center gap-1.5 sm:gap-2">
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
            disabled={downloadingPdf}
            onClick={handleDownloadPdf}
            className="flex-1 min-w-0 h-11 px-2.5 sm:px-3.5 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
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
            aria-label={ui.downloadPngLabel}
            disabled={downloadingPng}
            onClick={handleDownloadPng}
            className="flex-1 min-w-0 h-11 px-2.5 sm:px-3.5 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] active:scale-[0.99] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPng ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#FFB703] shrink-0" />
                <span className="truncate">{ui.mobileSavingPng}</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4 text-[#FFB703] shrink-0" />
                <span className="truncate">{ui.mobileDownloadPng}</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={ui.printLabel}
            title={ui.printLabel}
            disabled={printing}
            onClick={handlePrint}
            className="shrink-0 h-11 w-11 sm:w-auto sm:px-3.5 rounded-xl bg-white dark:bg-slate-800 hover:border-[#2A9D8F] border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-65 text-[#0F1E36] dark:text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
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
