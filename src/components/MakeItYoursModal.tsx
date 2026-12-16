import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Loader2,
  Pencil,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ColoringSheet,
  PaperSize,
  PersonalizeLetterStyle,
  SheetPersonalization,
} from '../types';
import { TranslationDictionary } from '../i18n/translations';
import {
  ArtworkSource,
  PAPER_SPECS,
  downloadPersonalizedSheetPdf,
  drawPersonalizedSheetToCanvas,
  ensurePersonalizeFontsLoaded,
  loadSheetArtworkSource,
  printPersonalizedSheet,
} from '../utils/personalize-sheet';

interface MakeItYoursModalProps {
  open: boolean;
  sheet: ColoringSheet;
  sheetTitle: string;
  paperSize: PaperSize;
  t?: TranslationDictionary;
  inPrintSet: boolean;
  savedPersonalization?: SheetPersonalization;
  onChangePaperSize: (size: PaperSize) => void;
  onSaveToPrintSet: (sheet: ColoringSheet, personalization: SheetPersonalization) => void;
  onClose: () => void;
}

const TOP_TITLE_IDEAS = [
  'Happy Birthday!',
  'Happy Birthday, ___!',
  'Merry Christmas!',
  'Happy Halloween!',
  'Thank You!',
  'I Love You!',
  'Get Well Soon!',
];

const BOTTOM_LINE_IDEAS = ['Name: ___', 'Name ___ Date ___'];

const LETTER_STYLE_OPTIONS: Array<{
  id: PersonalizeLetterStyle;
  label: string;
  subtext: string;
}> = [
  { id: 'bubble', label: 'Bubble letters', subtext: 'to color in' },
  { id: 'tracing', label: 'Tracing letters', subtext: 'to practice writing' },
  { id: 'solid', label: 'Solid', subtext: 'classic print' },
  { id: 'fancy', label: 'Fancy', subtext: 'script letters' },
];

export const MakeItYoursModal: React.FC<MakeItYoursModalProps> = ({
  open,
  sheet,
  sheetTitle,
  paperSize,
  t,
  inPrintSet,
  savedPersonalization,
  onChangePaperSize,
  onSaveToPrintSet,
  onClose,
}) => {
  const [topTitle, setTopTitle] = useState(savedPersonalization?.topTitle ?? '');
  const [bottomLine, setBottomLine] = useState(savedPersonalization?.bottomLine ?? '');
  const [letterStyle, setLetterStyle] = useState<PersonalizeLetterStyle>(
    savedPersonalization?.letterStyle ?? 'bubble'
  );
  const [artwork, setArtwork] = useState<ArtworkSource | null>(null);
  const [loadingArtwork, setLoadingArtwork] = useState(false);
  const [fontsTick, setFontsTick] = useState(0);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [justSavedSet, setJustSavedSet] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const topInputRef = useRef<HTMLInputElement | null>(null);
  const bottomInputRef = useRef<HTMLInputElement | null>(null);

  // Sync draft state when opening the modal or switching sheets
  useEffect(() => {
    if (!open) return;
    setTopTitle(savedPersonalization?.topTitle ?? '');
    setBottomLine(savedPersonalization?.bottomLine ?? '');
    setLetterStyle(savedPersonalization?.letterStyle ?? 'bubble');
    setJustSavedSet(false);
  }, [open, sheet.id, savedPersonalization]);

  // Lock body scroll & close on Escape while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  // Load high-resolution CORS-safe artwork + web fonts when modal opens
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingArtwork(true);

    ensurePersonalizeFontsLoaded().then(() => {
      if (!cancelled) setFontsTick((n) => n + 1);
    });

    loadSheetArtworkSource(sheet, 2200)
      .then((src) => {
        if (!cancelled) {
          setArtwork(src);
          setLoadingArtwork(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setArtwork(null);
          setLoadingArtwork(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, sheet]);

  // Instant WYSIWYG canvas redraw on any change (uses exact same non-overlapping layout engine as 300 DPI PDF)
  useEffect(() => {
    if (!open || !artwork || !previewCanvasRef.current) return;
    drawPersonalizedSheetToCanvas(
      previewCanvasRef.current,
      artwork,
      paperSize,
      { topTitle, bottomLine, letterStyle },
      'preview'
    );
  }, [open, artwork, paperSize, topTitle, bottomLine, letterStyle, fontsTick]);

  if (!open) return null;

  const currentPersonalization: SheetPersonalization = {
    topTitle,
    bottomLine,
    letterStyle,
  };

  const matchesSavedInPrintSet =
    inPrintSet &&
    (savedPersonalization?.topTitle ?? '') === topTitle &&
    (savedPersonalization?.bottomLine ?? '') === bottomLine &&
    (savedPersonalization?.letterStyle ?? 'bubble') === letterStyle;

  const handleApplyTopIdea = (idea: string) => {
    setTopTitle(idea);
    setJustSavedSet(false);
    const blankIndex = idea.indexOf('___');
    window.requestAnimationFrame(() => {
      const input = topInputRef.current;
      if (!input) return;
      input.focus();
      if (blankIndex !== -1) {
        input.setSelectionRange(blankIndex, blankIndex + 3);
      } else {
        input.setSelectionRange(idea.length, idea.length);
      }
    });
  };

  const handleApplyBottomIdea = (idea: string) => {
    setBottomLine(idea);
    setJustSavedSet(false);
    const blankIndex = idea.indexOf('___');
    window.requestAnimationFrame(() => {
      const input = bottomInputRef.current;
      if (!input) return;
      input.focus();
      if (blankIndex !== -1) {
        input.setSelectionRange(blankIndex, blankIndex + 3);
      } else {
        input.setSelectionRange(idea.length, idea.length);
      }
    });
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadPersonalizedSheetPdf(
        sheet,
        paperSize,
        currentPersonalization,
        artwork
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrint = async () => {
    if (printing) return;
    setPrinting(true);
    try {
      await printPersonalizedSheet(sheet, paperSize, currentPersonalization, artwork);
    } finally {
      setPrinting(false);
    }
  };

  const handleSavePrintSet = () => {
    onSaveToPrintSet(sheet, currentPersonalization);
    setJustSavedSet(true);
    window.setTimeout(() => setJustSavedSet(false), 2200);
  };

  const renderStyleSample = (style: PersonalizeLetterStyle) => {
    if (style === 'bubble') {
      return (
        <svg viewBox="0 0 64 28" className="w-12 h-6 shrink-0" aria-hidden="true">
          <text
            x="32"
            y="22"
            textAnchor="middle"
            fontSize="22"
            fontWeight="700"
            fontFamily='"Fredoka", "Plus Jakarta Sans", sans-serif'
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="3"
            paintOrder="stroke fill"
            strokeLinejoin="round"
          >
            Aa
          </text>
        </svg>
      );
    }
    if (style === 'tracing') {
      return (
        <svg viewBox="0 0 64 28" className="w-12 h-6 shrink-0" aria-hidden="true">
          <text
            x="32"
            y="22"
            textAnchor="middle"
            fontSize="22"
            fontWeight="700"
            fontFamily='"Andika", "Plus Jakarta Sans", sans-serif'
            fill="none"
            stroke="#1E293B"
            strokeWidth="1.35"
            strokeDasharray="2.8 2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            Aa
          </text>
        </svg>
      );
    }
    if (style === 'fancy') {
      return (
        <span
          aria-hidden="true"
          style={{ fontFamily: '"Dancing Script", Georgia, cursive' }}
          className="w-12 text-center text-[22px] leading-none font-bold text-[#0F1E36] dark:text-white shrink-0"
        >
          Aa
        </span>
      );
    }
    return (
      <span
        aria-hidden="true"
        className="w-12 text-center text-[19px] leading-none font-extrabold text-[#0F1E36] dark:text-white shrink-0"
      >
        Aa
      </span>
    );
  };

  const paperSpec = PAPER_SPECS[paperSize];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="make-it-yours-title"
      onClick={onClose}
      className="no-print fixed inset-0 z-50 bg-[#0F1E36]/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1040px] max-h-[94dvh] bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] dark:bg-amber-500/20 text-[#B45309] dark:text-amber-300 border border-[#FDE68A] dark:border-amber-500/30 flex items-center justify-center shrink-0">
              <Pencil className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="make-it-yours-title"
                className="text-base sm:text-lg font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-tight flex items-center gap-1.5"
              >
                <span>Make It Yours</span>
                <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                {sheetTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Make It Yours modal"
            className="w-10 h-10 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 hover:bg-[#F1F5F9] dark:hover:bg-slate-700 text-[#475569] dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E36]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: 2-Column Desktop, Stacked Mobile */}
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Live WYSIWYG Sheet Preview */}
          <div className="lg:col-span-6 bg-[#FAF8F5] dark:bg-[#0B1320] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] dark:border-slate-800 p-4 sm:p-6 flex flex-col items-center justify-center gap-3">
            <div
              style={{ aspectRatio: paperSpec.aspectRatio }}
              className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] bg-white rounded-xl shadow-[0_12px_32px_-8px_rgba(15,30,54,0.16)] ring-1 ring-[#CBD5E1]/90 dark:ring-slate-700 overflow-hidden flex items-center justify-center"
            >
              {loadingArtwork && (
                <div className="absolute inset-0 bg-white/90 z-10 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-[#64748B]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#2A9D8F]" />
                  <span>Preparing live preview...</span>
                </div>
              )}
              <canvas
                ref={previewCanvasRef}
                aria-label={`Live preview of ${sheetTitle} with your custom text`}
                className="w-full h-full block"
              />
            </div>

            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 flex flex-wrap items-center justify-center gap-1.5 text-center">
              <span>Live Preview</span>
              <span aria-hidden="true">·</span>
              <span>{paperSpec.fullLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">300 DPI</span>
            </div>
          </div>

          {/* Right Column: Personalization Controls */}
          <div className="lg:col-span-6 p-4 sm:p-6 space-y-5 flex flex-col justify-between bg-white dark:bg-slate-900">
            <div className="space-y-4">
              {/* Input 1: Title at the top */}
              <div className="space-y-1.5">
                <label
                  htmlFor="personalize-top-title"
                  className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-100"
                >
                  Title at the top
                </label>
                <div className="relative">
                  <input
                    ref={topInputRef}
                    id="personalize-top-title"
                    type="text"
                    maxLength={80}
                    value={topTitle}
                    onChange={(e) => {
                      setTopTitle(e.target.value);
                      setJustSavedSet(false);
                    }}
                    placeholder="e.g. Happy Birthday, Mia!"
                    className="w-full h-11 pl-3.5 pr-9 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-sm font-semibold text-[#0F1E36] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F1E36] dark:focus:border-[#2A9D8F] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                  />
                  {topTitle && (
                    <button
                      type="button"
                      onClick={() => {
                        setTopTitle('');
                        setJustSavedSet(false);
                        topInputRef.current?.focus();
                      }}
                      aria-label="Clear top title"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-[#64748B] hover:text-[#0F1E36] hover:bg-slate-200/70 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Input 2: Line at the bottom (optional) */}
              <div className="space-y-1.5">
                <label
                  htmlFor="personalize-bottom-line"
                  className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-100"
                >
                  Line at the bottom{' '}
                  <span className="font-semibold text-[#64748B] dark:text-slate-400">
                    (optional)
                  </span>
                </label>
                <div className="relative">
                  <input
                    ref={bottomInputRef}
                    id="personalize-bottom-line"
                    type="text"
                    maxLength={80}
                    value={bottomLine}
                    onChange={(e) => {
                      setBottomLine(e.target.value);
                      setJustSavedSet(false);
                    }}
                    placeholder="e.g. Name: ______"
                    className="w-full h-11 pl-3.5 pr-9 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-sm font-semibold text-[#0F1E36] dark:text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F1E36] dark:focus:border-[#2A9D8F] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                  />
                  {bottomLine && (
                    <button
                      type="button"
                      onClick={() => {
                        setBottomLine('');
                        setJustSavedSet(false);
                        bottomInputRef.current?.focus();
                      }}
                      aria-label="Clear bottom line"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-[#64748B] hover:text-[#0F1E36] hover:bg-slate-200/70 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Ideas Clickable Chips */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[#475569] dark:text-slate-300">
                  Quick ideas
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TOP_TITLE_IDEAS.map((idea) => {
                    const active = topTitle === idea;
                    return (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => handleApplyTopIdea(idea)}
                        className={`h-8 px-2.5 rounded-full text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#0F1E36] border-[#0F1E36] text-white'
                            : 'bg-[#FAF8F5] dark:bg-slate-800 border-[#E2E8F0] dark:border-slate-700 text-[#334155] dark:text-slate-200 hover:border-[#0F1E36] dark:hover:border-slate-500'
                        }`}
                      >
                        {idea}
                      </button>
                    );
                  })}
                  {BOTTOM_LINE_IDEAS.map((idea) => {
                    const active = bottomLine === idea;
                    return (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => handleApplyBottomIdea(idea)}
                        className={`h-8 px-2.5 rounded-full text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                            : 'bg-[#ECFDF5]/60 dark:bg-teal-950/30 border-[#99F6E4] dark:border-teal-800 text-[#0F766E] dark:text-teal-300 hover:border-[#2A9D8F]'
                        }`}
                      >
                        {idea}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Letter Style 2x2 Selectable Card Grid */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[#475569] dark:text-slate-300">
                  Letter style
                </div>
                <div
                  role="radiogroup"
                  aria-label="Letter style"
                  className="grid grid-cols-2 gap-2"
                >
                  {LETTER_STYLE_OPTIONS.map((opt) => {
                    const selected = letterStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setLetterStyle(opt.id);
                          setJustSavedSet(false);
                        }}
                        className={`p-2.5 rounded-xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          selected
                            ? 'border-[#2A9D8F] bg-[#2A9D8F]/8 dark:bg-teal-500/15 shadow-xs'
                            : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:border-[#94A3B8] dark:hover:border-slate-500'
                        }`}
                      >
                        <div className="w-12 h-9 rounded-lg bg-[#FAF8F5] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 flex items-center justify-center shrink-0">
                          {renderStyleSample(opt.id)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#0F1E36] dark:text-white leading-tight truncate">
                            {opt.label}
                          </div>
                          <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 leading-tight mt-0.5 truncate">
                            {opt.subtext}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action Buttons, Paper Size Switcher & Privacy Note */}
            <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={printing || loadingArtwork}
                  onClick={handlePrint}
                  className="h-11 px-4 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {printing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#FFB703]" />
                      <span>{t?.printTray.buildingShort ?? 'Preparing...'}</span>
                    </>
                  ) : (
                    <>
                      <Printer className="w-4 h-4 text-[#FFB703]" />
                      <span>{t?.canvas.print ?? 'Print'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={downloadingPdf || loadingArtwork}
                  onClick={handleDownloadPdf}
                  className="h-11 px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                >
                  {downloadingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t?.printTray.buildingPdf ?? 'Building PDF...'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>{t?.card.downloadPdf ?? 'Download PDF'}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleSavePrintSet}
                className={`w-full h-11 px-4 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  justSavedSet || matchesSavedInPrintSet
                    ? 'bg-[#2A9D8F]/10 border-[#2A9D8F] text-[#115E59] dark:text-teal-300'
                    : 'bg-[#FAF8F5] dark:bg-slate-800 border-[#CBD5E1] dark:border-slate-700 hover:border-[#0F1E36] dark:hover:border-slate-500 text-[#0F1E36] dark:text-slate-100'
                }`}
              >
                {justSavedSet || matchesSavedInPrintSet ? (
                  <>
                    <Check className="w-4 h-4 text-[#2A9D8F]" />
                    <span>{t?.card.inPrintSet ?? 'Saved in Print Set'}</span>
                  </>
                ) : inPrintSet ? (
                  <>
                    <Plus className="w-4 h-4 text-[#2A9D8F]" />
                    <span>Update Personalized Page in Print Set</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Add to Print Set</span>
                  </>
                )}
              </button>

              {/* Inline Paper Size Switcher synced with global state */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400">
                <span className="font-semibold">PDF paper size:</span>
                <button
                  type="button"
                  onClick={() => onChangePaperSize('letter')}
                  aria-pressed={paperSize === 'letter'}
                  className={`font-extrabold cursor-pointer transition-colors ${
                    paperSize === 'letter'
                      ? 'text-[#0F1E36] dark:text-white underline underline-offset-4 decoration-[#E63946] decoration-2'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36] dark:hover:text-white'
                  }`}
                >
                  US Letter
                </button>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onChangePaperSize('a4')}
                  aria-pressed={paperSize === 'a4'}
                  className={`font-extrabold cursor-pointer transition-colors ${
                    paperSize === 'a4'
                      ? 'text-[#0F1E36] dark:text-white underline underline-offset-4 decoration-[#E63946] decoration-2'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36] dark:hover:text-white'
                  }`}
                >
                  A4
                </button>
              </div>

              {/* Privacy Note */}
              <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 flex items-center justify-center gap-1.5 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2A9D8F] shrink-0" />
                <span>Your text stays on your device. Free for personal &amp; classroom use.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
