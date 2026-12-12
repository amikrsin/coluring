import React from 'react';
import { Download, Paintbrush, ExternalLink, FileText } from 'lucide-react';
import { ColoringSheet, Locale, PaperSize } from '../types';
import { getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import { downloadBrandedPdf } from './print-brand';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/**
 * Extracts all H2 (##) and H3 (###) headings from Markdown content for the auto-generated TOC.
 */
export function extractMarkdownToc(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const cleanText = match[2]
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
    if (!cleanText) continue;

    const baseId = slugifyHeading(cleanText) || `section-${headings.length + 1}`;
    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    headings.push({ id, text: cleanText, level });
  }

  return headings;
}

function isSafeLinkUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('//')) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('//')) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)
  );
}

function renderInlineMarkdown(
  text: string,
  onNavigate?: (path: string) => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches **bold**, *italic*, `code`, or [label](url)
  const tokenRegex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `inl-${keyCounter++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-extrabold text-[#0F1E36] dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-slate-800 text-[#0F1E36] dark:text-[#6FD8C8] font-mono text-[0.88em] font-semibold"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (isSafeLinkUrl(href)) {
          const isInternal = href.startsWith('/') && !href.startsWith('//');
          nodes.push(
            <a
              key={key}
              href={href}
              target={isInternal || href.startsWith('#') ? undefined : '_blank'}
              rel={isInternal || href.startsWith('#') ? undefined : 'noopener noreferrer'}
              onClick={
                isInternal && onNavigate
                  ? (e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }
                  : undefined
              }
              className="text-[#2A9D8F] dark:text-[#6FD8C8] font-bold underline underline-offset-2 hover:text-[#E63946] transition-colors"
            >
              {label}
            </a>
          );
        } else {
          nodes.push(label);
        }
      } else {
        nodes.push(token);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface EmbeddedSheetCardProps {
  slug: string;
  sheets: ColoringSheet[];
  locale: Locale;
  paperSize: PaperSize;
  onColorOnline?: (sheet: ColoringSheet) => void;
  onOpenSheet?: (sheet: ColoringSheet) => void;
}

const EmbeddedSheetCard: React.FC<EmbeddedSheetCardProps> = ({
  slug,
  sheets,
  locale,
  paperSize,
  onColorOnline,
  onOpenSheet,
}) => {
  const sheet = sheets.find((s) => s.id === slug);

  if (!sheet) {
    return (
      <div className="my-6 p-4 rounded-2xl border border-dashed border-[#CBD5E1] dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800/60 flex items-center gap-3 text-xs text-[#64748B] dark:text-slate-400">
        <FileText className="w-4 h-4 shrink-0 text-[#2A9D8F]" />
        <span>
          Embedded coloring sheet <code className="font-mono font-bold">[sheet:{slug}]</code> was not
          found in the current catalog.
        </span>
      </div>
    );
  }

  const title = getText(sheet.title, locale);
  const desc = getText(sheet.description, locale);
  const fallbackArt = getLineArtDataUri(sheet.id);
  const previewSrc =
    sheet.thumbnailUrl &&
    !sheet.thumbnailUrl.startsWith('/cdn/thumbs/') &&
    !sheet.thumbnailUrl.toLowerCase().endsWith('.pdf')
      ? sheet.thumbnailUrl
      : fallbackArt;

  return (
    <aside
      aria-label={`Embedded printable coloring page: ${title}`}
      className="my-7 p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 shadow-xs flex flex-col sm:flex-row items-center gap-4 sm:gap-5 not-prose"
    >
      <button
        type="button"
        onClick={() => onOpenSheet?.(sheet)}
        className="w-28 h-36 sm:w-32 sm:h-40 rounded-xl bg-white border border-dashed border-[#CBD5E1] p-2 shrink-0 flex items-center justify-center overflow-hidden hover:border-[#E63946] transition-colors cursor-pointer"
        title={`View ${title}`}
      >
        <img
          src={previewSrc}
          alt={title}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== fallbackArt) img.src = fallbackArt;
          }}
          className="w-full h-full object-contain"
        />
      </button>

      <div className="flex-1 min-w-0 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#2A9D8F] dark:text-[#6FD8C8]">
          <span>Free Printable Coloring Page</span>
          <span aria-hidden="true">·</span>
          <span>{sheet.ageRange}</span>
        </div>

        <h4 className="mt-1 text-base sm:text-lg font-extrabold text-[#0F1E36] dark:text-white leading-snug">
          {title}
        </h4>

        <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-slate-300 line-clamp-2 leading-relaxed">
          {desc}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
          <button
            type="button"
            onClick={() => onColorOnline?.(sheet)}
            className="h-9 px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Paintbrush className="w-3.5 h-3.5" />
            <span>Color Online</span>
          </button>

          <button
            type="button"
            onClick={() =>
              void downloadBrandedPdf(
                sheet.pdfUrls[paperSize],
                `clorzilla-${sheet.id}-${paperSize}.pdf`
              )
            }
            className="h-9 px-4 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] dark:bg-white dark:hover:bg-slate-200 text-white dark:text-[#0F1E36] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF ({paperSize === 'a4' ? 'A4' : 'US Letter'})</span>
          </button>

          {onOpenSheet && (
            <button
              type="button"
              onClick={() => onOpenSheet(sheet)}
              className="h-9 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-600 hover:border-[#2A9D8F] text-xs font-bold text-[#334155] dark:text-slate-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Details</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

interface GuideMarkdownRendererProps {
  markdown: string;
  sheets: ColoringSheet[];
  locale: Locale;
  paperSize: PaperSize;
  onColorOnline?: (sheet: ColoringSheet) => void;
  onOpenSheet?: (sheet: ColoringSheet) => void;
  onNavigate?: (path: string) => void;
}

/**
 * Pure React Markdown renderer with zero dangerouslySetInnerHTML.
 * Supports H2/H3 headings with deterministic TOC anchors, bold/italic/code,
 * unordered & ordered lists, blockquotes, safe links, images, and [sheet:slug] cards.
 */
export const GuideMarkdownRenderer: React.FC<GuideMarkdownRendererProps> = ({
  markdown,
  sheets,
  locale,
  paperSize,
  onColorOnline,
  onOpenSheet,
  onNavigate,
}) => {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  const usedIds = new Map<string, number>();

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Embedded Coloring Sheet Shortcode: [sheet:slug-name]
    const sheetMatch = /^\[sheet:([a-z0-9-]+)\]$/i.exec(trimmed);
    if (sheetMatch) {
      blocks.push(
        <EmbeddedSheetCard
          key={`b-${blockKey++}`}
          slug={sheetMatch[1].toLowerCase()}
          sheets={sheets}
          locale={locale}
          paperSize={paperSize}
          onColorOnline={onColorOnline}
          onOpenSheet={onOpenSheet}
        />
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`b-${blockKey++}`}
          className="my-7 border-t border-[#E2E8F0] dark:border-slate-800"
        />
      );
      i++;
      continue;
    }

    // Headings H2 & H3 (linked to auto-generated TOC)
    const headingMatch = /^(#{2,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length as 2 | 3;
      const headingRaw = headingMatch[2].trim();
      const plainText = headingRaw
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/\*(.+?)\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .trim();
      const baseId = slugifyHeading(plainText) || `section-${blockKey}`;
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

      if (level === 2) {
        blocks.push(
          <h2
            key={`b-${blockKey++}`}
            id={id}
            className="scroll-mt-24 mt-9 mb-3.5 text-xl sm:text-2xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-snug"
          >
            {renderInlineMarkdown(headingRaw, onNavigate)}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={`b-${blockKey++}`}
            id={id}
            className="scroll-mt-24 mt-7 mb-2.5 text-lg sm:text-xl font-extrabold text-[#0F1E36] dark:text-slate-100 leading-snug"
          >
            {renderInlineMarkdown(headingRaw, onNavigate)}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Standalone Markdown Image: ![alt](url)
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmed);
    if (imgMatch) {
      const [, alt, url] = imgMatch;
      if (isSafeImageUrl(url)) {
        blocks.push(
          <figure key={`b-${blockKey++}`} className="my-6">
            <img
              src={url.trim()}
              alt={alt || 'Guide illustration'}
              loading="lazy"
              className="w-full rounded-2xl border border-[#E2E8F0] dark:border-slate-800 shadow-xs object-cover max-h-[420px]"
            />
            {alt && (
              <figcaption className="mt-2 text-center text-xs text-[#64748B] dark:text-slate-400">
                {alt}
              </figcaption>
            )}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Blockquote: > ...
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`b-${blockKey++}`}
          className="my-6 pl-4 sm:pl-5 py-3 pr-4 rounded-r-2xl border-l-4 border-[#2A9D8F] bg-[#FAF8F5] dark:bg-slate-800/60 text-[15px] sm:text-base text-[#1E293B] dark:text-slate-200 leading-7 italic"
        >
          {renderInlineMarkdown(quoteLines.join(' '), onNavigate)}
        </blockquote>
      );
      continue;
    }

    // Unordered List: - item or * item
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul
          key={`b-${blockKey++}`}
          className="my-4 pl-5 space-y-2.5 list-disc marker:text-[#E63946] text-[15px] sm:text-[16.5px] text-[#334155] dark:text-slate-300 leading-7 sm:leading-8"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, onNavigate)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List: 1. item
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`b-${blockKey++}`}
          className="my-4 pl-5 space-y-2.5 list-decimal marker:font-extrabold marker:text-[#2A9D8F] text-[15px] sm:text-[16.5px] text-[#334155] dark:text-slate-300 leading-7 sm:leading-8"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, onNavigate)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{2,3}\s+|[-*]\s+|\d+\.\s+|>\s?|\[sheet:[a-z0-9-]+\]$|!\[[^\]]*\]\([^)]+\)$|(-{3,}|\*{3,})$)/i.test(
        lines[i].trim()
      )
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(
        <p
          key={`b-${blockKey++}`}
          className="my-4 text-[15.5px] sm:text-[17px] text-[#334155] dark:text-slate-300 leading-7 sm:leading-8"
        >
          {renderInlineMarkdown(paraLines.join(' '), onNavigate)}
        </p>
      );
    }
  }

  return <div>{blocks}</div>;
};
