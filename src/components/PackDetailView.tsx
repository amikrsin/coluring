import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Download,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Plus,
  Printer,
  Check,
} from 'lucide-react';
import {
  ColoringSheet,
  Locale,
  PackWithSheets,
  PaperSize,
} from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { renderPdfPageToCanvas } from '../utils/pdf-canvas';
import { CombinedPdfPageInput, generateCombinedPdfBytes } from '../utils/pdf-generator';
import { stampPdfBytesWithDomain } from '../utils/print-brand';
import { SheetCard } from './SheetCard';
import { PackCard } from './PackCard';
import { AdSlot } from './AdSlot';

interface PackDetailViewProps {
  pack: PackWithSheets;
  relatedPacks: PackWithSheets[];
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  printSetIds: Set<string>;
  onChangePaperSize: (size: PaperSize) => void;
  onBackHome: () => void;
  onOpenPack: (slug: string) => void;
  onOpenSheet: (sheet: ColoringSheet) => void;
  onTogglePrintSet: (sheet: ColoringSheet) => void;
  onAddPackToPrintSet: (sheets: ColoringSheet[]) => void;
  onColorOnline: (sheet: ColoringSheet) => void;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export const PackDetailView: React.FC<PackDetailViewProps> = ({
  pack,
  relatedPacks,
  locale,
  t,
  paperSize,
  printSetIds,
  onChangePaperSize,
  onBackHome,
  onOpenPack,
  onOpenSheet,
  onTogglePrintSet,
  onAddPackToPrintSet,
  onColorOnline,
}) => {
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);
  const [buildingPdf, setBuildingPdf] = useState(false);

  useEffect(() => {
    setDescExpanded(false);
    try {
      const saved = localStorage.getItem(`colorworld_vote_${pack.slug}`);
      setUserVote(saved === 'up' || saved === 'down' ? saved : null);
    } catch {
      setUserVote(null);
    }
  }, [pack.slug]);

  const handleVoteClick = (dir: 'up' | 'down') => {
    const next = userVote === dir ? null : dir;
    setUserVote(next);
    try {
      if (next) localStorage.setItem(`colorworld_vote_${pack.slug}`, next);
      else localStorage.removeItem(`colorworld_vote_${pack.slug}`);
    } catch {
      // ignore storage errors
    }
  };

  const resolveSafePdfUrl = (sheet: ColoringSheet): string | undefined => {
    const preferred =
      paperSize === 'letter' &&
      sheet.pdfUrls?.letter &&
      !sheet.pdfUrls.letter.startsWith('/cdn/pdfs/')
        ? sheet.pdfUrls.letter
        : sheet.sourcePdfUrl;
    if (!preferred) return undefined;
    const trimmed = preferred.trim();
    if (
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      (trimmed.startsWith('/') && !trimmed.startsWith('//'))
    ) {
      return trimmed;
    }
    return undefined;
  };

  const handleDownloadPackPdf = async () => {
    if (pack.sheets.length === 0 || buildingPdf) return;
    setBuildingPdf(true);

    try {
      // Single direct PDF sheet: stamp domain footer cleanly before download
      const singlePdfUrl = pack.sheets.length === 1 ? resolveSafePdfUrl(pack.sheets[0]) : undefined;
      if (singlePdfUrl) {
        const fileName = `clorzilla-${pack.slug}-${paperSize}.pdf`;
        try {
          const res = await fetch(singlePdfUrl, { mode: 'cors' });
          if (res.ok) {
            const brandedBytes = await stampPdfBytesWithDomain(await res.arrayBuffer());
            const blob = new Blob([new Uint8Array(brandedBytes)], {
              type: 'application/pdf',
            });
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
            return;
          }
        } catch {
          // Fall back to direct download if cross-origin fetch is blocked
        }
        const link = document.createElement('a');
        link.href = singlePdfUrl;
        link.download = fileName;
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        link.remove();
        return;
      }

      const pageInputs: CombinedPdfPageInput[] = [];
      for (const sheet of pack.sheets) {
        const sheetTitle = getText(sheet.title, locale);
        const pdfUrl = resolveSafePdfUrl(sheet);
        if (pdfUrl) {
          try {
            const offscreen = document.createElement('canvas');
            const { width, height } = await renderPdfPageToCanvas(
              pdfUrl,
              offscreen,
              1,
              1100
            );
            const jpegDataUrl = offscreen.toDataURL('image/jpeg', 0.92);
            pageInputs.push({
              sheetId: sheet.id,
              title: sheetTitle,
              jpegBytes: dataUrlToUint8Array(jpegDataUrl),
              jpegWidth: width,
              jpegHeight: height,
            });
          } catch {
            pageInputs.push({
              sheetId: sheet.id,
              title: sheetTitle,
            });
          }
        } else {
          pageInputs.push({
            sheetId: sheet.id,
            title: sheetTitle,
          });
        }
      }

      const pdfBytes = generateCombinedPdfBytes(pageInputs, paperSize);
      const pdfBuffer = pdfBytes.buffer.slice(
        pdfBytes.byteOffset,
        pdfBytes.byteOffset + pdfBytes.byteLength
      ) as ArrayBuffer;
      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `clorzilla-${pack.slug}-${paperSize}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } finally {
      setBuildingPdf(false);
    }
  };

  const title = getText(pack.title, locale);
  const seoIntro = getText(pack.seoIntro, locale);
  const categoryLabel = t.categories[pack.category] || pack.category;
  const allInSet = pack.sheets.length > 0 && pack.sheets.every((s) => printSetIds.has(s.id));

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-8">
      {/* Breadcrumb Navigation: Single clean line on mobile (← Home / Category) */}
      <nav
        aria-label="Breadcrumb"
        className="mb-3 sm:mb-6 flex flex-nowrap md:flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#64748B] dark:text-slate-400 overflow-hidden"
      >
        <button
          type="button"
          onClick={onBackHome}
          className="shrink-0 inline-flex items-center gap-1.5 font-bold text-[#0F1E36] dark:text-slate-200 hover:text-[#E63946] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="md:hidden">Home</span>
          <span className="hidden md:inline">{t.pack.backHome}</span>
        </button>
        <span aria-hidden="true" className="shrink-0">/</span>
        <span className="truncate font-semibold md:font-normal text-[#475569] dark:text-slate-300">
          {categoryLabel}
        </span>
        <span aria-hidden="true" className="hidden md:inline shrink-0">/</span>
        <span className="hidden md:inline font-semibold text-[#1E293B] dark:text-slate-100 truncate">
          {title}
        </span>
      </nav>

      {/* Compact Pack Header Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-4 sm:p-7 paper-card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 lg:gap-6">
          <div className="max-w-3xl">
            {/* Compact single metadata line without redundant category name */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#2A9D8F] dark:text-[#6FD8C8]">
              <span className="tabular-nums">
                {pack.sheets.length}{' '}
                {pack.sheets.length === 1
                  ? locale === 'en'
                    ? 'printable sheet'
                    : t.card.page
                  : locale === 'en'
                    ? 'printable sheets'
                    : t.pack.sheetsInPack}
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">·</span>
              <span className="text-[#475569] dark:text-slate-300">
                {locale === 'en' ? 'Free 300 DPI PDF' : t.card.freePdfSpec}
              </span>
            </div>

            <h1 className="mt-1.5 text-xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-tight">
              {title}
            </h1>

            <p
              className={`mt-2 sm:mt-3 text-xs sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed ${
                descExpanded ? '' : 'line-clamp-2 md:line-clamp-none'
              }`}
            >
              {seoIntro}
            </p>
            {seoIntro.length > 90 && (
              <button
                type="button"
                onClick={() => setDescExpanded((prev) => !prev)}
                className="md:hidden mt-1 inline-flex items-center text-xs font-bold text-[#2A9D8F] dark:text-[#6FD8C8] hover:underline cursor-pointer"
              >
                {descExpanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>

          {/* Right Paper Switcher + Pack Actions */}
          <div className="flex flex-col items-stretch lg:items-end gap-2.5 shrink-0">
            {/* Mobile/Tablet Paper Format Switcher (desktop uses global Header toggle) */}
            <div className="flex lg:hidden items-center justify-between gap-2 py-1.5 border-y border-[#E2E8F0] dark:border-slate-800">
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                {t.pack.paperFormat}
              </span>
              <div className="inline-flex items-center bg-[#FAF8F5] dark:bg-slate-800 p-0.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => onChangePaperSize('letter')}
                  className={`px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    paperSize === 'letter'
                      ? 'bg-[#0F1E36] text-white shadow-sm'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                  }`}
                >
                  {t.pack.usLetter}
                </button>
                <button
                  type="button"
                  onClick={() => onChangePaperSize('a4')}
                  className={`px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    paperSize === 'a4'
                      ? 'bg-[#0F1E36] text-white shadow-sm'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                  }`}
                >
                  A4
                </button>
              </div>
            </div>

            {/* Primary Download Pack PDF + Secondary Add Pack to Print Set */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 lg:min-w-[240px]">
              <button
                type="button"
                disabled={buildingPdf || pack.sheets.length === 0}
                onClick={handleDownloadPackPdf}
                className="h-11 px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] disabled:opacity-65 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                {buildingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>{t.printTray.buildingPdf}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download Pack PDF</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onAddPackToPrintSet(pack.sheets)}
                aria-pressed={allInSet}
                className={`h-11 px-4 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  allInSet
                    ? 'bg-[#2A9D8F]/10 border-[#2A9D8F] text-[#115E59] dark:text-teal-300'
                    : 'bg-[#FAF8F5] dark:bg-slate-800 border-[#CBD5E1] dark:border-slate-700 hover:border-[#0F1E36] dark:hover:border-slate-500 text-[#0F1E36] dark:text-slate-100'
                }`}
              >
                {allInSet ? (
                  <>
                    <Check className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                    <span>{t.card.inPrintSet}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>{t.pack.addPackToTray}</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-center lg:justify-end gap-1.5 text-[11px] sm:text-xs text-[#64748B] dark:text-slate-400">
              <Printer className="w-3.5 h-3.5 text-[#2A9D8F] shrink-0" />
              <span>{t.pack.noSignUp}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Responsive Coloring Sheets Grid */}
      <section className="mt-4 sm:mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {pack.sheets.map((sheet, idx) => (
            <SheetCard
              key={sheet.id}
              sheet={sheet}
              locale={locale}
              t={t}
              paperSize={paperSize}
              priority={idx < 4}
              inPrintSet={printSetIds.has(sheet.id)}
              onOpenSheet={onOpenSheet}
              onTogglePrintSet={onTogglePrintSet}
              onColorOnline={onColorOnline}
            />
          ))}
        </div>
      </section>

      {/* Pack Feedback Bar placed cleanly below the coloring sheets grid */}
      <section
        aria-label="Pack feedback"
        className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3"
      >
        <span className="text-xs sm:text-sm font-semibold text-[#475569] dark:text-slate-300">
          {t.pack.helpful}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleVoteClick('up')}
            className={`h-9 px-3.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              userVote === 'up'
                ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:border-[#2A9D8F]'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>
              {userVote === 'up'
                ? locale === 'es'
                  ? '¡Útil!'
                  : 'Helpful!'
                : locale === 'es'
                ? 'Sí'
                : 'Yes'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleVoteClick('down')}
            className={`h-9 px-3.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              userVote === 'down'
                ? 'bg-[#0F1E36] border-[#0F1E36] text-white'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:border-[#64748B]'
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span>No</span>
          </button>
        </div>
      </section>

      <AdSlot slotId="pack-detail-mid" format="leaderboard" />

      {/* Related Collections */}
      {relatedPacks.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white mb-5">
            {t.pack.relatedPacks}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedPacks.map((rel) => (
              <PackCard
                key={rel.slug}
                pack={rel}
                locale={locale}
                t={t}
                onOpenPack={onOpenPack}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
