import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  ArrowRight,
  BookOpen,
  Download,
  Printer,
  Paintbrush,
  Pencil,
  Plus,
  Check,
  Link2,
  Share2,
  Loader2,
  FileText,
  Sparkles,
  Maximize2,
  ShieldCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import { ColoringSheet, Locale, PaperSize, SheetPersonalization } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import { slugify } from '../data/catalog-store';
import { getSheetEditorialData } from '../data/sheet-editorial';
import { renderPdfThumbnailDataUrl } from '../utils/pdf-canvas';
import { generateColoringPdfBytes } from '../utils/pdf-generator';
import { stampPdfBytesWithDomain } from '../utils/print-brand';
import { hasActivePersonalization } from '../utils/personalize-sheet';
import { SheetCard } from './SheetCard';
import { AdSlot } from './AdSlot';
import { LazyChunkErrorBoundary } from './LazyChunkErrorBoundary';

// Lazy-load MakeItYoursModal so personalization canvas code never loads during initial sheet view
const MakeItYoursModal = lazy(() =>
  import('./MakeItYoursModal').then((m) => ({ default: m.MakeItYoursModal }))
);

interface SheetDetailViewProps {
  sheet: ColoringSheet;
  categoryLabel: string;
  subcategory: string;
  relatedSheets: ColoringSheet[];
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  inPrintSet: boolean;
  printSetIds: Set<string>;
  savedPersonalization?: SheetPersonalization;
  onChangePaperSize: (size: PaperSize) => void;
  onNavigate: (path: string) => void;
  onOpenSheet: (sheet: ColoringSheet) => void;
  onTogglePrintSet: (sheet: ColoringSheet) => void;
  onSavePersonalizedToPrintSet?: (
    sheet: ColoringSheet,
    personalization: SheetPersonalization
  ) => void;
  onColorOnline: (sheet: ColoringSheet) => void;
}

export const SheetDetailView: React.FC<SheetDetailViewProps> = ({
  sheet,
  categoryLabel,
  subcategory,
  relatedSheets,
  locale,
  t,
  paperSize,
  inPrintSet,
  printSetIds,
  savedPersonalization,
  onChangePaperSize,
  onNavigate,
  onOpenSheet,
  onTogglePrintSet,
  onSavePersonalizedToPrintSet,
  onColorOnline,
}) => {
  const title = getText(sheet.title, locale);
  const description = getText(sheet.description, locale);
  const editorial = getSheetEditorialData(sheet, categoryLabel, subcategory, description);
  const fallbackArtUri = getLineArtDataUri(sheet.id);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSwatchHex, setCopiedSwatchHex] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [makeItYoursOpen, setMakeItYoursOpen] = useState(false);

  useEffect(() => {
    setLightboxOpen(false);
    setMakeItYoursOpen(false);
  }, [sheet.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const dedicatedPreviewUrl =
    sheet.thumbnailUrl &&
    !sheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
    !sheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
      ? sheet.thumbnailUrl
      : sheet.lineArtUrl &&
        !sheet.lineArtUrl.startsWith('/cdn/lineart/') &&
        !sheet.lineArtUrl.startsWith('/cdn/thumbs/') &&
        !sheet.lineArtUrl.toLowerCase().endsWith('.pdf')
      ? sheet.lineArtUrl
      : '';
  const needsPdfPreview = Boolean(sheet.sourcePdfUrl && !dedicatedPreviewUrl);

  useEffect(() => {
    if (!needsPdfPreview || !sheet.sourcePdfUrl) {
      setPdfPreviewUrl(null);
      return;
    }
    let cancelled = false;
    renderPdfThumbnailDataUrl(sheet.sourcePdfUrl, 1200)
      .then((url) => {
        if (!cancelled) setPdfPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPdfPreviewUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [needsPdfPreview, sheet.sourcePdfUrl, sheet.id]);

  const previewSrc = needsPdfPreview
    ? pdfPreviewUrl || ''
    : dedicatedPreviewUrl || sheet.lineArtUrl || sheet.thumbnailUrl || fallbackArtUri;

  useEffect(() => {
    if (!previewSrc) {
      setImgLoaded(false);
      return;
    }
    if (
      previewImgRef.current &&
      previewImgRef.current.complete &&
      previewImgRef.current.naturalWidth > 0
    ) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [previewSrc, sheet.id]);

  const difficultyLabel =
    sheet.difficulty === 'easy'
      ? t.card.easy
      : sheet.difficulty === 'detailed'
      ? t.card.detailed
      : t.card.medium;

  const pdfHref = sheet.pdfUrls[paperSize];
  const isRemoteOrStaticPdf =
    Boolean(pdfHref) &&
    (pdfHref.startsWith('https://') ||
      pdfHref.startsWith('http://') ||
      (pdfHref.startsWith('/') && !pdfHref.startsWith('//') && !pdfHref.startsWith('/cdn/pdfs/')));

  const handleDownloadFreePdf = async () => {
    const fileName = `clorzilla-${sheet.id}-${paperSize}.pdf`;

    if (isRemoteOrStaticPdf) {
      setDownloadingPdf(true);
      try {
        const res = await fetch(pdfHref, { mode: 'cors' });
        if (res.ok) {
          const rawBuf = await res.arrayBuffer();
          const brandedBytes = await stampPdfBytesWithDomain(rawBuf);
          const blob = new Blob([new Uint8Array(brandedBytes)], {
            type: 'application/pdf',
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          setDownloadingPdf(false);
          return;
        }
      } catch {
        // Cross-origin R2 without download CORS header: fall back to direct anchor navigation
      }
      const a = document.createElement('a');
      a.href = pdfHref;
      a.download = fileName;
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setDownloadingPdf(false);
      return;
    }

    // Pure client-side 300 DPI vector PDF generation for built-in catalog sheets
    setDownloadingPdf(true);
    try {
      const pdfBytes = generateColoringPdfBytes(sheet.id, title, paperSize);
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintDirectly = () => {
    window.print();
  };

  const getShareUrl = () => `${window.location.origin}/${locale}/page/${sheet.id}`;

  const handleCopyShareLink = async () => {
    const shareUrl = getShareUrl();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleNativeShare = async () => {
    const shareUrl = getShareUrl();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${title} – Free Printable Coloring Page | Clorzilla`,
          text: description,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // User canceled native share sheet; do not treat as error
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    await handleCopyShareLink();
  };

  const handleAnchorNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const categoryPath = `/${locale}/category/${sheet.category}`;
  const subcategoryPath = subcategory
    ? `/${locale}/category/${sheet.category}/${slugify(subcategory)}`
    : categoryPath;

  return (
    <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-8 print:p-0 print:m-0 print:max-w-none">
      {/* Breadcrumb Navigation: Home / Category / Sub-Category (/ Sheet Title on md+) */}
      <nav
        aria-label="Breadcrumb"
        className="no-print mb-1.5 sm:mb-6 flex flex-nowrap md:flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#64748B] dark:text-slate-400 overflow-hidden"
      >
        <a
          href={`/${locale}/`}
          onClick={(e) => handleAnchorNav(e, `/${locale}/`)}
          className="shrink-0 hover:text-[#E63946] transition-colors"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
        <a
          href={categoryPath}
          onClick={(e) => handleAnchorNav(e, categoryPath)}
          className="hover:text-[#E63946] transition-colors truncate"
        >
          {categoryLabel}
        </a>
        {subcategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
            <a
              href={subcategoryPath}
              onClick={(e) => handleAnchorNav(e, subcategoryPath)}
              className="hover:text-[#E63946] transition-colors truncate"
            >
              {subcategory}
            </a>
          </>
        )}
        <ChevronRight className="hidden md:inline-block w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
        <span
          aria-current="page"
          className="hidden md:inline text-[#0F1E36] dark:text-slate-100 font-bold truncate max-w-md"
        >
          {title}
        </span>
      </nav>

      {/* Main 2-Column Coloring Sheet Showcase & Action Module */}
      <section className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-2 sm:gap-6 lg:gap-x-8 lg:gap-y-0 items-start print:block">
        {/* Title, Compact Metadata & Mobile/Tablet Paper Size (above the fold on mobile, seamless card top on lg+ desktop) */}
        <div className="no-print lg:col-start-8 lg:col-span-5 lg:row-start-1 self-start lg:bg-white lg:dark:bg-slate-900 lg:rounded-t-2xl lg:border lg:border-b-0 lg:border-[#E2E8F0] lg:dark:border-slate-800 lg:px-6 lg:pt-6 lg:pb-2.5">
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-snug sm:leading-tight">
            {title}
          </h1>

          {/* Compact Difficulty & Age Line directly below H1 */}
          <div className="mt-0.5 sm:mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400">
            <span>{difficultyLabel}</span>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">
              ·
            </span>
            <span>{sheet.ageRange}</span>
          </div>

          {/* Mobile/Tablet Paper Size Selector above the fold near title (desktop uses global Header toggle) */}
          <div className="mt-1.5 sm:mt-2.5 flex lg:hidden items-center justify-between gap-2 py-1.5 sm:py-2 border-y border-[#E2E8F0] dark:border-slate-800">
            <span className="text-xs font-bold text-[#475569] dark:text-slate-300">
              {t.pack.paperFormat}
            </span>
            <div className="flex items-center rounded-lg bg-white dark:bg-slate-800 p-0.5 sm:p-1 border border-[#E2E8F0] dark:border-slate-700">
              <button
                type="button"
                onClick={() => onChangePaperSize('letter')}
                className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  paperSize === 'letter'
                    ? 'bg-[#0F1E36] text-white'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                }`}
              >
                {t.pack.usLetter}
              </button>
              <button
                type="button"
                onClick={() => onChangePaperSize('a4')}
                className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  paperSize === 'a4'
                    ? 'bg-[#0F1E36] text-white'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                }`}
              >
                A4
              </button>
            </div>
          </div>
        </div>

        {/* Left Column (7 cols): Large High-Contrast Printable Coloring Sheet Frame */}
        <div className="lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:row-span-2 print-sheet-frame">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-1.5 sm:p-3.5 paper-card-shadow print:border-0 print:shadow-none print:p-0 print:bg-white print:rounded-none">
            <div className="relative w-full aspect-[4/5] max-h-[52vh] sm:max-h-[58vh] md:max-h-none bg-white rounded-xl border-[1.5px] border-dashed border-[#CBD5E1] dark:border-slate-600 p-1 sm:p-2.5 flex items-center justify-center overflow-hidden print:border-0 print:rounded-none print:p-0 print:aspect-auto print:h-auto print:max-h-none">
              {/* Mobile Top-Right Compact Print Set Pill ("+ Set" / "✓ Added", >= 44px touch target) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePrintSet(sheet);
                }}
                title={inPrintSet ? t.card.inPrintSet : t.card.addToPrintSet}
                aria-label={inPrintSet ? t.card.inPrintSet : t.card.addToPrintSet}
                aria-pressed={inPrintSet}
                className="no-print md:hidden absolute top-1 right-1 z-20 min-h-[44px] px-1 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] rounded-full"
              >
                <span
                  className={`h-8 px-3 rounded-full inline-flex items-center gap-1 text-xs font-extrabold transition-colors shadow-sm whitespace-nowrap ${
                    inPrintSet
                      ? 'bg-[#2A9D8F] text-white hover:bg-[#21867A]'
                      : 'bg-[#E63946] text-white hover:bg-[#D62839]'
                  }`}
                >
                  {inPrintSet ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.75} />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2.75} />
                      <span>Set</span>
                    </>
                  )}
                </span>
              </button>

              <div
                aria-hidden="true"
                className={`no-print pointer-events-none absolute inset-2 rounded-lg skeleton-shimmer transition-opacity duration-300 ease-out ${
                  previewSrc && imgLoaded ? 'opacity-0' : 'opacity-100'
                }`}
              />
              {previewSrc ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Zoom ${title} full-screen preview`}
                  className="group relative w-full h-full flex items-center justify-center cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A9D8F] rounded-lg print:block print:h-auto print:rounded-none"
                >
                  <img
                    ref={previewImgRef}
                    src={previewSrc}
                    alt={`${title} – Free Printable Coloring Page`}
                    width={850}
                    height={1063}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onLoad={() => setImgLoaded(true)}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!sheet.sourcePdfUrl && img.src !== fallbackArtUri) {
                        img.src = fallbackArtUri;
                      }
                      setImgLoaded(true);
                    }}
                    className={`print-sheet-image relative w-full h-full object-contain contrast-[1.12] transition-opacity duration-300 ease-out ${
                      imgLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className="no-print pointer-events-none absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-[#0F1E36]/70 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shadow-sm"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </button>
              ) : (
                <div className="relative z-10 flex flex-col items-center gap-2 text-xs font-semibold text-[#64748B]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#2A9D8F]" />
                  <span>Preparing high-resolution preview...</span>
                </div>
              )}
            </div>

            <div className="hidden print:block text-center text-xs font-semibold text-[#475569] pt-2">
              clorzilla.com · Free Printable
            </div>

            <div className="no-print mt-2 sm:mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
              <span>
                Free PDF • 300 DPI • {paperSize === 'letter' ? 'US Letter (8.5×11 in)' : 'A4 (210×297 mm)'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center gap-1.5 font-bold text-[#0F1E36] dark:text-slate-200 hover:text-[#E63946] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1.5 font-bold text-[#0F1E36] dark:text-slate-200 hover:text-[#E63946] transition-colors cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      <span className="text-[#16A34A]">Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Description, Desktop/Tablet Actions, Specs Box & Beside-Preview Ad Slot */}
        <div className="no-print lg:col-start-8 lg:col-span-5 lg:row-start-2 self-start space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl lg:rounded-t-none border lg:border-t-0 border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6 lg:pt-0 space-y-5">
            <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
              {description}
            </p>

            {/* Primary Action Buttons (Tablet/Desktop only — mobile uses fixed sticky bottom action bar) */}
            <div className="hidden md:block space-y-2.5">
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={handleDownloadFreePdf}
                className="w-full h-12 px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] disabled:opacity-65 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.printTray.buildingPdf}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{t.card.downloadFreePdf}</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handlePrintDirectly}
                  className="h-11 px-4 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4 text-[#FFB703]" />
                  <span>{t.card.printDirectly}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onColorOnline(sheet)}
                  className="h-11 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Paintbrush className="w-4 h-4" />
                  <span>{t.card.colorOnline}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onTogglePrintSet(sheet)}
                aria-pressed={inPrintSet}
                className={`w-full h-11 px-4 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  inPrintSet
                    ? 'bg-[#2A9D8F]/10 border-[#2A9D8F] text-[#115E59] dark:text-teal-300'
                    : 'bg-[#FAF8F5] dark:bg-slate-800 border-[#CBD5E1] dark:border-slate-700 hover:border-[#0F1E36] dark:hover:border-slate-500 text-[#0F1E36] dark:text-slate-100'
                }`}
              >
                {inPrintSet ? (
                  <>
                    <Check className="w-4 h-4 text-[#2A9D8F]" />
                    <span>{t.card.inPrintSet}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>{t.card.addToPrintSet}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMakeItYoursOpen(true)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] hover:bg-[#FEF3C7] dark:bg-amber-500/10 dark:hover:bg-amber-500/20 dark:border-amber-400/70 text-[#92400E] dark:text-amber-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 text-[#D97706] dark:text-amber-300 shrink-0" />
                <span>{t.card.makeItYours}</span>
              </button>
              {hasActivePersonalization(savedPersonalization) && (
                <p className="text-[11px] font-semibold text-[#0F766E] dark:text-teal-300 text-center">
                  Personalized version saved in Print Set
                </p>
              )}
            </div>

            {/* Mobile Entry Point for Make It Yours (keeps fixed bottom bar uncluttered) */}
            <div className="md:hidden">
              <button
                type="button"
                onClick={() => setMakeItYoursOpen(true)}
                className="w-full h-11 px-4 rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] hover:bg-[#FEF3C7] dark:bg-amber-500/10 dark:hover:bg-amber-500/20 dark:border-amber-400/70 text-[#92400E] dark:text-amber-200 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 text-[#D97706] dark:text-amber-300 shrink-0" />
                <span>{t.card.makeItYours}</span>
              </button>
            </div>

            {/* Sheet Specifications Box */}
            <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2.5">
              <h2 className="text-xs font-extrabold text-[#0F1E36] dark:text-white tracking-wide">
                Sheet Specifications
              </h2>
              <dl className="divide-y divide-[#E2E8F0]/70 dark:divide-slate-800 text-xs">
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-[#64748B] dark:text-slate-400 font-semibold">
                    <FileText className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>Format</span>
                  </dt>
                  <dd className="font-bold text-[#0F1E36] dark:text-slate-100">PDF</dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-[#64748B] dark:text-slate-400 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>Resolution</span>
                  </dt>
                  <dd className="font-bold text-[#0F1E36] dark:text-slate-100 tabular-nums">
                    300 DPI
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-[#64748B] dark:text-slate-400 font-semibold">
                    <Maximize2 className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>Paper Size</span>
                  </dt>
                  <dd className="font-bold text-[#0F1E36] dark:text-slate-100">
                    US Letter &amp; A4
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-[#64748B] dark:text-slate-400 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2A9D8F]" />
                    <span>License</span>
                  </dt>
                  <dd className="font-bold text-[#0F1E36] dark:text-slate-100 text-right">
                    Free for Personal &amp; Classroom Use
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* AdSense Banner Slot cleanly placed beside the preview */}
          <AdSlot slotId="sheet-detail-sidebar" format="sidebar" />
        </div>
      </section>

      {/* AdSense Banner Slot cleanly placed below the preview */}
      <AdSlot slotId="sheet-detail-below-preview" format="leaderboard" />

      {/* Editorial Context, Step-by-Step Coloring Ideas, Color Palette, Supplies & FAQ */}
      <article className="no-print mt-10 pt-8 border-t border-[#E2E8F0] dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-8 max-w-3xl space-y-8">
          <div>
            <div className="text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
              Coloring Guide &amp; Printable Notes
            </div>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight text-balance">
              About {title}
            </h2>
            <div className="mt-4 space-y-4 text-sm sm:text-[15px] text-[#334155] dark:text-slate-300 leading-relaxed">
              {editorial.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Step-by-Step Coloring Ideas */}
          <div className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
            <h3 className="text-lg font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
              Step-by-Step Coloring Ideas for {title}
            </h3>
            <ol className="mt-4 space-y-4">
              {editorial.coloringSteps.map((step, idx) => (
                <li key={step.title} className="flex items-start gap-3.5">
                  <span className="text-sm font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8] tabular-nums shrink-0 pt-0.5">
                    0{idx + 1}.
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                      {step.title}
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Visual Suggested Color Palette Swatches */}
          <div className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                Suggested Color Palette
              </h3>
              <span className="text-xs text-[#64748B] dark:text-slate-400">
                Tap any swatch to copy its color code for Color Online
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
              {editorial.swatches.map((swatch) => {
                const isCopied = copiedSwatchHex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(swatch.hex).catch(() => {});
                      setCopiedSwatchHex(swatch.hex);
                      setTimeout(() => setCopiedSwatchHex(null), 1600);
                    }}
                    className="group text-left rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2A9D8F] p-2.5 transition-colors cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="block w-full h-9 rounded-lg border border-black/10"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="mt-2 text-xs font-extrabold text-[#0F1E36] dark:text-white truncate">
                      {isCopied ? 'Copied!' : swatch.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#64748B] dark:text-slate-400">
                      {swatch.hex}
                    </div>
                    <p className="mt-1 text-[11px] text-[#475569] dark:text-slate-300 leading-snug line-clamp-2">
                      {swatch.usage}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Sheet FAQ Accordion */}
          <div className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
            <h3 className="text-lg font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
              Printing &amp; Coloring FAQ
            </h3>
            <div className="mt-3.5 space-y-2.5">
              {editorial.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-bold text-[#0F1E36] dark:text-white leading-snug">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#E63946]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside
          aria-label="Helpful coloring guide"
          className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] dark:border-slate-800 pt-6 lg:pt-0 lg:pl-8"
        >
          {/* Contextual Guide Link */}
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Helpful Clorzilla Guide</span>
            </div>
            <a
              href={`/${locale}/guides/${editorial.guideLink.slug}`}
              onClick={(e) => handleAnchorNav(e, `/${locale}/guides/${editorial.guideLink.slug}`)}
              className="mt-2 block group rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2A9D8F] p-3.5 transition-colors"
            >
              <div className="text-xs sm:text-sm font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors leading-snug">
                {editorial.guideLink.title}
              </div>
              <p className="mt-1 text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                {editorial.guideLink.summary}
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
                Read guide
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </a>
          </div>
        </aside>
      </article>

      {/* Related Coloring Pages Grid (8 Sheets prioritized by same sub-category) */}
      {relatedSheets.length > 0 && (
        <section className="no-print mt-10 pt-8 border-t border-[#E2E8F0] dark:border-slate-800">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                Related Coloring Pages
              </h2>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                More free printable {subcategory || categoryLabel} sheets in 300 DPI US Letter &amp; A4 PDF.
              </p>
            </div>
            <a
              href={categoryPath}
              onClick={(e) => handleAnchorNav(e, categoryPath)}
              className="text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap"
            >
              Browse all {categoryLabel}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
            {relatedSheets.slice(0, 8).map((rel) => (
              <SheetCard
                key={rel.id}
                sheet={rel}
                locale={locale}
                t={t}
                paperSize={paperSize}
                priority={false}
                inPrintSet={printSetIds.has(rel.id)}
                onOpenSheet={onOpenSheet}
                onTogglePrintSet={onTogglePrintSet}
                onColorOnline={onColorOnline}
              />
            ))}
          </div>
        </section>
      )}

      {/* Mobile-Only Fixed Bottom Action Bar (< 768px) */}
      <div
        role="region"
        aria-label="Quick actions"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0B1320]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-slate-800 shadow-[0_-6px_24px_rgba(15,30,54,0.08)] px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-[540px] mx-auto flex flex-col gap-2">
          {/* Top Row: Full-width Primary Download Free PDF */}
          <button
            type="button"
            disabled={downloadingPdf}
            onClick={handleDownloadFreePdf}
            className="w-full h-11 px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] active:scale-[0.99] disabled:opacity-65 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{t.printTray.buildingPdf}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.card.downloadFreePdf}</span>
              </>
            )}
          </button>

          {/* Bottom Row: Clean 50/50 split of Print and Color Online */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePrintDirectly}
              className="h-11 px-3 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-[#FFB703] shrink-0" />
              <span>{t.canvas.print}</span>
            </button>

            <button
              type="button"
              onClick={() => onColorOnline(sheet)}
              className="h-11 px-3 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Paintbrush className="w-4 h-4 shrink-0" />
              <span>{t.card.colorOnline}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Preview Lightbox Modal */}
      {lightboxOpen && previewSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} full-screen preview`}
          onClick={() => setLightboxOpen(false)}
          className="no-print fixed inset-0 z-50 bg-[#0B1320]/92 backdrop-blur-sm flex flex-col items-center justify-between pt-3 sm:pt-5 px-3 sm:px-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))]"
        >
          {/* Clean Top Header: Title, 300 DPI Printable + Interactive US Letter/A4 Toggle, and Close Button */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl flex items-center justify-between gap-3 shrink-0"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm sm:text-base font-extrabold text-white truncate">
                {title}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span className="whitespace-nowrap">300 DPI Printable</span>
                <div
                  role="group"
                  aria-label="Paper size"
                  className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={paperSize === 'letter'}
                    onClick={() => onChangePaperSize('letter')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      paperSize === 'letter'
                        ? 'bg-white text-[#0F1E36] shadow-xs'
                        : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {t.pack.usLetter}
                  </button>
                  <button
                    type="button"
                    aria-pressed={paperSize === 'a4'}
                    onClick={() => onChangePaperSize('a4')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      paperSize === 'a4'
                        ? 'bg-white text-[#0F1E36] shadow-xs'
                        : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    A4
                  </button>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen preview"
              className="w-11 h-11 shrink-0 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Centered Coloring Sheet Preview (strictly bounded clear of header and bottom floating bar) */}
          <div className="relative w-full max-w-4xl flex-1 min-h-0 flex items-center justify-center py-3 sm:py-4">
            <img
              src={previewSrc}
              alt={`${title} – Full-Screen Printable Coloring Page`}
              decoding="async"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[70dvh] sm:max-h-[75vh] max-w-full w-auto h-auto object-contain rounded-xl bg-white p-2 sm:p-4 shadow-2xl contrast-[1.12]"
            />
          </div>

          {/* Sleek Floating Bottom Quick-Action Pill */}
          <div
            role="toolbar"
            aria-label="Preview quick actions"
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-20px)] rounded-full bg-[#0F1E36]/88 backdrop-blur-md border border-white/15 shadow-2xl p-1.5 flex items-center gap-1.5"
          >
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={handleDownloadFreePdf}
              className="h-10 sm:h-11 px-3 sm:px-4 rounded-full bg-[#E63946] hover:bg-[#D62839] active:scale-[0.98] disabled:opacity-65 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              {downloadingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin shrink-0" />
                  <span>{t.printTray.buildingShort}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span>{t.card.downloadPdf}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrintDirectly}
              className="h-10 sm:h-11 px-3 sm:px-3.5 rounded-full bg-white/12 hover:bg-white/20 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFB703] shrink-0" />
              <span>{t.canvas.print}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLightboxOpen(false);
                onColorOnline(sheet);
              }}
              className="h-10 sm:h-11 px-3 sm:px-3.5 rounded-full bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Paintbrush className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{t.card.colorOnline}</span>
            </button>
          </div>
        </div>
      )}
      {/* Make It Yours (Personalize / Add Title) Modal — mounted only when opened */}
      {makeItYoursOpen && (
        <LazyChunkErrorBoundary
          label="Personalization Editor"
          onClose={() => setMakeItYoursOpen(false)}
        >
          <Suspense fallback={null}>
            <MakeItYoursModal
              open={makeItYoursOpen}
              sheet={sheet}
              sheetTitle={title}
              paperSize={paperSize}
              t={t}
              inPrintSet={inPrintSet}
              savedPersonalization={savedPersonalization}
              onChangePaperSize={onChangePaperSize}
              onSaveToPrintSet={(targetSheet, personalization) => {
                if (onSavePersonalizedToPrintSet) {
                  onSavePersonalizedToPrintSet(targetSheet, personalization);
                } else if (!inPrintSet) {
                  onTogglePrintSet(targetSheet);
                }
              }}
              onClose={() => setMakeItYoursOpen(false)}
            />
          </Suspense>
        </LazyChunkErrorBoundary>
      )}
    </main>
  );
};
