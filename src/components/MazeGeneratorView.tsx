import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Download,
  Eye,
  FileText,
  Globe,
  Heart,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  Printer,
  RefreshCw,
  RotateCcw,
  Sliders,
  Square,
  Star,
  Triangle,
} from 'lucide-react';
import { Locale, PaperSize } from '../types';
import { TranslationDictionary } from '../i18n/translations';
import {
  MAZE_LANGUAGE_ORDER,
  MAZE_LOCALES,
  MazeGeneratorFaqItem,
  getMazeLocalePack,
  isBuiltInMazeTitle,
} from '../data/maze-i18n';
import {
  DEFAULT_MAZE_CONFIG,
  MazeAlgorithm,
  MazeDifficulty,
  MazePlacement,
  MazeShape,
  MazeWorksheetConfig,
  generateMaze,
  generateMazePdfBytes,
  generateMazePngBlob,
  printMazeWorksheet,
  renderMazePageToCanvas,
} from '../utils/maze-generator';
import { getToolsIndexPath } from '../data/tools-index-i18n';
import { triggerBlobDownload } from '../utils/download-file';
import { AdSlot } from './AdSlot';

export type { MazeGeneratorFaqItem };
export const MAZE_GENERATOR_FAQS: MazeGeneratorFaqItem[] = MAZE_LOCALES.en.seo.faqs;

const QUICK_SWATCHES = ['#000000', '#0F1E36', '#1E3A8A', '#2A9D8F', '#E63946', '#7C3AED'];

interface MazeGeneratorViewProps {
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
  printSetCount?: number;
  onOpenPrintSet?: () => void;
}

type PreviewTab = 'worksheet' | 'answer-key';
type PanelTab = 'settings' | 'theme';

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

export const MazeGeneratorView: React.FC<MazeGeneratorViewProps> = ({
  locale,
  t,
  paperSize,
  onChangePaperSize,
  onNavigate,
  printSetCount = 0,
  onOpenPrintSet,
}) => {
  const uiPack = getMazeLocalePack(locale);
  const { ui, seo } = uiPack;

  const [config, setConfig] = useState<MazeWorksheetConfig>(() => {
    const initialPack = getMazeLocalePack(locale);
    return {
      ...DEFAULT_MAZE_CONFIG,
      language: locale,
      title: initialPack.printed.defaultTitle,
      paperSize: initialPack.defaultPaperSize,
    };
  });

  const [previewTab, setPreviewTab] = useState<PreviewTab>('worksheet');
  const [panelTab, setPanelTab] = useState<PanelTab>('settings');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const userOverrodePaperRef = useRef(false);
  const prevLocaleRef = useRef<Locale>(locale);
  const prevGlobalPaperRef = useRef<PaperSize>(paperSize);

  const applyWorksheetLanguage = (nextLang: Locale) => {
    const nextPack = getMazeLocalePack(nextLang);
    setConfig((prev) => ({
      ...prev,
      language: nextLang,
      title: isBuiltInMazeTitle(prev.title) ? nextPack.printed.defaultTitle : prev.title,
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

  // Generate maze only when structural maze parameters or seed change
  const maze = useMemo(
    () => generateMaze(config),
    [config.shape, config.difficulty, config.algorithm, config.placement, config.seed]
  );

  // Render live crisp preview whenever maze, theme, title, language, paper size, or tab changes
  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      renderMazePageToCanvas(
        canvasRef.current,
        maze,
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
  }, [maze, config, previewTab]);

  const updateConfig = <K extends keyof MazeWorksheetConfig>(
    key: K,
    value: MazeWorksheetConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleShapeSelect = (nextShape: MazeShape) => {
    setConfig((prev) => {
      const nextPlacement: MazePlacement =
        nextShape === 'circle'
          ? prev.placement
          : prev.placement === 'edge-center'
          ? 'top-bottom'
          : prev.placement;
      return {
        ...prev,
        shape: nextShape,
        placement: nextPlacement,
      };
    });
  };

  const handleGenerateNewMaze = () => {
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
    const activePack = getMazeLocalePack(locale);
    userOverrodePaperRef.current = false;
    setConfig({
      ...DEFAULT_MAZE_CONFIG,
      language: locale,
      title: activePack.printed.defaultTitle,
      paperSize: activePack.defaultPaperSize,
      seed: Math.floor(Math.random() * 2147483646) + 1,
    });
    setPreviewTab('worksheet');
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const pdfBytes = await generateMazePdfBytes(maze, config);
      const safeSlug = toSafeFilenameSlug(config.title, 'maze-challenge');
      const fileName = `clorzilla-${safeSlug}-${config.shape}-${config.paperSize}.pdf`;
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
      const blob = await generateMazePngBlob(maze, config, showAnswerKey);
      const safeSlug = toSafeFilenameSlug(config.title, 'maze');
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
      await printMazeWorksheet(maze, config, pagesToPrint);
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

  const worksheetPack = getMazeLocalePack(config.language);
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

      {/* Compact Clean Header */}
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

      {/* Main Responsive Generator Grid */}
      <section
        aria-label={ui.studioAria}
        className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-start"
      >
        {/* LEFT COLUMN (7–8 cols on md/lg): Live A4/US Letter Worksheet Preview */}
        <div className="md:col-span-7 lg:col-span-8 md:sticky md:top-20">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-3 sm:p-5 paper-card-shadow">
            {/* Top Preview Header */}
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
                  {maze.solution.length} {ui.stepsUnit}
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

        {/* RIGHT COLUMN (4–5 cols on md/lg): Unified Control Panel */}
        <div className="md:col-span-5 lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 paper-card-shadow overflow-hidden">
            {/* Mobile-only collapsible header */}
            <button
              type="button"
              onClick={() => setMobilePanelOpen((v) => !v)}
              aria-expanded={mobilePanelOpen}
              className="md:hidden w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#FAF8F5] dark:bg-slate-800/60 border-b border-[#E2E8F0] dark:border-slate-800 cursor-pointer"
            >
              <span className="flex items-center gap-2 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                <Sliders className="w-4 h-4 text-[#2A9D8F]" />
                <span>{ui.mobilePanelTitle}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] transition-transform ${
                  mobilePanelOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div className={mobilePanelOpen ? 'block' : 'hidden md:block'}>
              <div
                role="tablist"
                aria-label={ui.mobilePanelTitle}
                className="grid grid-cols-2 p-2 gap-1.5 bg-[#FAF8F5] dark:bg-slate-800/50 border-b border-[#E2E8F0] dark:border-slate-800"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={panelTab === 'settings'}
                  onClick={() => setPanelTab('settings')}
                  className={`h-11 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    panelTab === 'settings'
                      ? 'bg-[#0F1E36] text-white shadow-xs'
                      : 'text-[#475569] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <Sliders className="w-4 h-4 shrink-0" />
                  <span>{ui.panelTabSettings}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={panelTab === 'theme'}
                  onClick={() => setPanelTab('theme')}
                  className={`h-11 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    panelTab === 'theme'
                      ? 'bg-[#0F1E36] text-white shadow-xs'
                      : 'text-[#475569] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span>{ui.panelTabTheme}</span>
                </button>
              </div>

              {/* TAB 1: SETTINGS */}
              {panelTab === 'settings' && (
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Worksheet Language Selector */}
                  <div>
                    <label
                      htmlFor="maze-language-select"
                      className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#2A9D8F]" />
                      <span>{ui.worksheetLanguageLabel}</span>
                    </label>
                    <select
                      id="maze-language-select"
                      value={config.language}
                      onChange={(e) => applyWorksheetLanguage(e.target.value as Locale)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-bold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] cursor-pointer"
                    >
                      {MAZE_LANGUAGE_ORDER.map((langCode) => (
                        <option key={langCode} value={langCode}>
                          {MAZE_LOCALES[langCode].nativeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Worksheet Title + Name & Date Toggle */}
                  <div className="space-y-2.5">
                    <div>
                      <label
                        htmlFor="maze-title-input"
                        className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5"
                      >
                        {ui.worksheetTitleLabel}
                      </label>
                      <input
                        id="maze-title-input"
                        type="text"
                        maxLength={80}
                        value={config.title}
                        onChange={(e) => updateConfig('title', e.target.value)}
                        placeholder={worksheetPack.printed.defaultTitle}
                        className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-base md:text-sm font-semibold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                      />
                    </div>

                    <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={config.showNameDate}
                        onChange={(e) => updateConfig('showNameDate', e.target.checked)}
                        className="w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F]"
                      />
                      <span>{ui.showNameDateLabel}</span>
                    </label>
                  </div>

                  {/* Maze Shape Selector */}
                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.shapeLabel}
                    </span>
                    <div className="grid grid-cols-5 md:grid-cols-3 lg:grid-cols-5 gap-1.5">
                      {(
                        [
                          { id: 'rectangle', icon: Square },
                          { id: 'circle', icon: Circle },
                          { id: 'triangle', icon: Triangle },
                          { id: 'heart', icon: Heart },
                          { id: 'star', icon: Star },
                        ] as { id: MazeShape; icon: typeof Square }[]
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = config.shape === opt.id;
                        const shapeCopy = ui.shapes[opt.id];
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-label={shapeCopy.full}
                            aria-pressed={active}
                            onClick={() => handleShapeSelect(opt.id)}
                            className={`min-w-0 py-2.5 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0F1E36] text-white border-[#0F1E36] shadow-xs'
                                : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="text-[10px] font-bold leading-none truncate max-w-full">
                              {shapeCopy.short}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Difficulty Selector */}
                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.difficultyLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['preschool', 'kids', 'challenge', 'expert'] as MazeDifficulty[]).map(
                        (diffId) => {
                          const active = config.difficulty === diffId;
                          const diffCopy = ui.difficulties[diffId];
                          return (
                            <button
                              key={diffId}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateConfig('difficulty', diffId)}
                              className={`min-w-0 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#0F1E36] text-white border-[#0F1E36] shadow-xs'
                                  : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                              }`}
                            >
                              <div className="text-xs font-extrabold leading-tight truncate">
                                {diffCopy.label}
                              </div>
                              <div
                                className={`text-[10px] font-semibold mt-0.5 truncate ${
                                  active ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'
                                }`}
                              >
                                {diffCopy.sub}
                              </div>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Maze Style / Algorithm */}
                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.algorithmLabel}
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(['backtracker', 'hunt-and-kill', 'kruskal'] as MazeAlgorithm[]).map(
                        (algoId) => {
                          const active = config.algorithm === algoId;
                          const algoCopy = ui.algorithms[algoId];
                          return (
                            <button
                              key={algoId}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateConfig('algorithm', algoId)}
                              className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                active
                                  ? 'bg-[#2A9D8F]/10 dark:bg-[#2A9D8F]/20 border-[#2A9D8F] text-[#0F1E36] dark:text-white'
                                  : 'bg-[#FAF8F5] dark:bg-slate-800 border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:border-[#94A3B8]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold">{algoCopy.label}</div>
                                <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                                  {algoCopy.sub}
                                </div>
                              </div>
                              <span
                                aria-hidden="true"
                                className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                                  active
                                    ? 'border-[#2A9D8F]'
                                    : 'border-[#CBD5E1] dark:border-slate-600'
                                }`}
                              >
                                {active && <span className="w-2 h-2 rounded-full bg-[#2A9D8F]" />}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Start & Finish Placement */}
                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.placementLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'top-bottom', show: true },
                          { id: 'left-right', show: true },
                          { id: 'edge-center', show: config.shape === 'circle' },
                        ] as { id: MazePlacement; show: boolean }[]
                      )
                        .filter((opt) => opt.show)
                        .map((opt) => {
                          const active = config.placement === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateConfig('placement', opt.id)}
                              className={`min-w-0 h-10 px-2 rounded-xl border text-[11px] lg:text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap truncate ${
                                opt.id === 'edge-center' ? 'col-span-2' : ''
                              } ${
                                active
                                  ? 'bg-[#0F1E36] text-white border-[#0F1E36]'
                                  : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F]'
                              }`}
                            >
                              {ui.placements[opt.id]}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {/* Prominent Generate New Maze Button */}
                  <button
                    type="button"
                    onClick={handleGenerateNewMaze}
                    className="w-full h-11 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] active:scale-[0.99] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" />
                    <span>{ui.generateNewMaze}</span>
                  </button>
                </div>
              )}

              {/* TAB 2: THEME */}
              {panelTab === 'theme' && (
                <div className="p-4 sm:p-5 space-y-5">
                  {/* Page Border Toggle + Color + Width */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2.5 text-sm font-extrabold text-[#0F1E36] dark:text-white cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={config.showBorder}
                          onChange={(e) => updateConfig('showBorder', e.target.checked)}
                          className="w-4 h-4 rounded border-[#CBD5E1] text-[#2A9D8F] focus:ring-[#2A9D8F] cursor-pointer accent-[#2A9D8F]"
                        />
                        <span>{ui.pageBorderLabel}</span>
                      </label>
                      <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {config.showBorder ? `${config.borderWidth}px` : ui.borderOff}
                      </span>
                    </div>

                    {config.showBorder && (
                      <div className="pl-1 space-y-3">
                        <div>
                          <label
                            htmlFor="maze-border-color"
                            className="block text-xs font-bold text-[#475569] dark:text-slate-300 mb-1.5"
                          >
                            {ui.borderColorLabel}
                          </label>
                          <div className="flex items-center gap-2 flex-wrap">
                            {QUICK_SWATCHES.map((hex) => (
                              <button
                                key={`border-${hex}`}
                                type="button"
                                aria-label={`${ui.borderColorLabel} ${hex}`}
                                onClick={() => updateConfig('borderColor', hex)}
                                style={{ backgroundColor: hex }}
                                className={`w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform ${
                                  config.borderColor.toLowerCase() === hex.toLowerCase()
                                    ? 'border-[#FFB703] scale-110 shadow-sm'
                                    : 'border-white dark:border-slate-700'
                                }`}
                              />
                            ))}
                            <input
                              id="maze-border-color"
                              type="color"
                              value={config.borderColor}
                              onChange={(e) => updateConfig('borderColor', e.target.value)}
                              className="w-8 h-8 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-transparent cursor-pointer p-0.5"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-xs font-bold text-[#475569] dark:text-slate-300 mb-1">
                            <label htmlFor="maze-border-width">{ui.borderWidthLabel}</label>
                            <span className="tabular-nums text-[#2A9D8F]">
                              {config.borderWidth}px
                            </span>
                          </div>
                          <input
                            id="maze-border-width"
                            type="range"
                            min={0}
                            max={6}
                            step={1}
                            value={config.borderWidth}
                            onChange={(e) => updateConfig('borderWidth', Number(e.target.value))}
                            className="w-full h-2 rounded-lg bg-[#E2E8F0] dark:bg-slate-700 accent-[#2A9D8F] cursor-pointer"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[#F1F5F9] dark:border-slate-800" />

                  {/* Wall Color + Wall Thickness */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                        <label
                          htmlFor="maze-wall-color"
                          className="text-xs font-extrabold text-[#0F1E36] dark:text-slate-200"
                        >
                          {ui.wallColorLabel}
                        </label>
                        <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                          {ui.wallColorHint}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {QUICK_SWATCHES.map((hex) => (
                          <button
                            key={`wall-${hex}`}
                            type="button"
                            aria-label={`${ui.wallColorLabel} ${hex}`}
                            onClick={() => updateConfig('wallColor', hex)}
                            style={{ backgroundColor: hex }}
                            className={`w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform ${
                              config.wallColor.toLowerCase() === hex.toLowerCase()
                                ? 'border-[#FFB703] scale-110 shadow-sm'
                                : 'border-white dark:border-slate-700'
                            }`}
                          />
                        ))}
                        <input
                          id="maze-wall-color"
                          type="color"
                          value={config.wallColor}
                          onChange={(e) => updateConfig('wallColor', e.target.value)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-transparent cursor-pointer p-0.5"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1">
                        <label htmlFor="maze-wall-thickness">{ui.wallThicknessLabel}</label>
                        <span className="tabular-nums text-[#2A9D8F]">
                          {config.wallThickness}px
                        </span>
                      </div>
                      <input
                        id="maze-wall-thickness"
                        type="range"
                        min={1}
                        max={6}
                        step={1}
                        value={config.wallThickness}
                        onChange={(e) => updateConfig('wallThickness', Number(e.target.value))}
                        className="w-full h-2 rounded-lg bg-[#E2E8F0] dark:bg-slate-700 accent-[#2A9D8F] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="border-t border-[#F1F5F9] dark:border-slate-800" />

                  {/* Paper Format Toggle */}
                  <div>
                    <span className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                      {ui.paperFormatLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={ui.paperFormatLabel}
                      className="grid grid-cols-2 bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-1 gap-1"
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
                </div>
              )}

              {/* Export Options Footer inside Control Panel */}
              <div className="px-4 sm:px-5 py-4 bg-[#FAF8F5] dark:bg-slate-800/40 border-t border-[#E2E8F0] dark:border-slate-800 space-y-3">
                <label className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={config.includeAnswerKey}
                    onChange={(e) => updateConfig('includeAnswerKey', e.target.checked)}
                    className="w-4 h-4 rounded border-[#CBD5E1] text-[#E63946] focus:ring-[#E63946] cursor-pointer accent-[#E63946]"
                  />
                  <span>{ui.includeAnswerKeyLabel}</span>
                </label>

                <div className="hidden md:flex flex-col gap-2">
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
        <AdSlot slotId="maze-generator-below-tool" format="leaderboard" />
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

        {/* Localized 4-Question FAQ Accordion (mirrors FAQPage JSON-LD schema) */}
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
            onClick={handleGenerateNewMaze}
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
