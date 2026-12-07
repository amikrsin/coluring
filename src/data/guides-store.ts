import rawGuidesDoc from './guides.json';
import { GuideCategory } from '../utils/guide-covers';

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface GuideSeoMeta {
  metaTitle: string;
  metaDescription: string;
}

export type GuideStatus = 'Draft' | 'Published';

export interface BlogGuide {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: GuideCategory;
  status: GuideStatus;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  featuredImage: string;
  featuredImageAlt: string;
  seo: GuideSeoMeta;
  faqs?: GuideFaqItem[];
  content: string; // Markdown body supporting H2/H3, bold, lists, links, blockquotes, images, and [sheet:slug]
}

export interface GuidesDocument {
  version: number;
  updatedAt: string;
  guides: BlogGuide[];
}

export const GUIDE_CATEGORIES: GuideCategory[] = [
  'Printing Guides',
  'Coloring Tips',
  'Parenting & Kids',
  'Seasonal Activities',
];

const GUIDES_STORAGE_KEY = 'clorzilla_guides_doc_v1';

export function slugifyGuide(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function estimateReadingTimeMinutes(markdown: string): number {
  const plain = markdown
    .replace(/\[sheet:[^\]]+\]/gi, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]/g, ' ');
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function getDefaultDocument(): GuidesDocument {
  return structuredClone(rawGuidesDoc as GuidesDocument);
}

function isValidGuideCategory(val: unknown): val is GuideCategory {
  return typeof val === 'string' && GUIDE_CATEGORIES.includes(val as GuideCategory);
}

function sanitizeGuideItem(raw: unknown): BlogGuide | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim() : '';
  const slug = typeof obj.slug === 'string' ? slugifyGuide(obj.slug) : slugifyGuide(title);
  if (!title || !slug) return null;

  const content = typeof obj.content === 'string' ? obj.content : '';
  const excerpt =
    typeof obj.excerpt === 'string' && obj.excerpt.trim()
      ? obj.excerpt.trim()
      : content
          .replace(/\[sheet:[^\]]+\]/gi, '')
          .replace(/[#>*_`]/g, '')
          .trim()
          .slice(0, 160);

  const category: GuideCategory = isValidGuideCategory(obj.category)
    ? obj.category
    : 'Coloring Tips';
  const status: GuideStatus = obj.status === 'Draft' ? 'Draft' : 'Published';
  const today = new Date().toISOString().split('T')[0];

  const rawSeo = (obj.seo && typeof obj.seo === 'object' ? obj.seo : {}) as Record<string, unknown>;
  const metaTitle =
    typeof rawSeo.metaTitle === 'string' && rawSeo.metaTitle.trim()
      ? rawSeo.metaTitle.trim().slice(0, 120)
      : `${title} | Clorzilla`.slice(0, 60);
  const metaDescription =
    typeof rawSeo.metaDescription === 'string' && rawSeo.metaDescription.trim()
      ? rawSeo.metaDescription.trim().slice(0, 220)
      : excerpt.slice(0, 155);

  const rawFaqs = Array.isArray(obj.faqs) ? obj.faqs : [];
  const faqs: GuideFaqItem[] = rawFaqs
    .filter(
      (f): f is GuideFaqItem =>
        Boolean(f) &&
        typeof f === 'object' &&
        typeof (f as Record<string, unknown>).question === 'string' &&
        typeof (f as Record<string, unknown>).answer === 'string' &&
        (f as Record<string, string>).question.trim().length > 0 &&
        (f as Record<string, string>).answer.trim().length > 0
    )
    .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));

  const featuredImage =
    typeof obj.featuredImage === 'string' &&
    (obj.featuredImage === '' ||
      obj.featuredImage.startsWith('data:image/') ||
      obj.featuredImage.startsWith('https://') ||
      obj.featuredImage.startsWith('http://') ||
      obj.featuredImage.startsWith('/'))
      ? obj.featuredImage
      : '';

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `guide-${slug}`,
    slug,
    title,
    excerpt,
    category,
    status,
    author:
      typeof obj.author === 'string' && obj.author.trim()
        ? obj.author.trim()
        : 'Clorzilla Editorial Team',
    publishedAt: typeof obj.publishedAt === 'string' && obj.publishedAt ? obj.publishedAt : today,
    updatedAt: typeof obj.updatedAt === 'string' && obj.updatedAt ? obj.updatedAt : today,
    readingTimeMinutes:
      typeof obj.readingTimeMinutes === 'number' && obj.readingTimeMinutes > 0
        ? Math.round(obj.readingTimeMinutes)
        : estimateReadingTimeMinutes(content),
    featuredImage,
    featuredImageAlt:
      typeof obj.featuredImageAlt === 'string' ? obj.featuredImageAlt.trim() : title,
    seo: { metaTitle, metaDescription },
    faqs: faqs.length > 0 ? faqs : undefined,
    content,
  };
}

export function loadGuidesDocument(): GuidesDocument {
  const fallback = getDefaultDocument();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(GUIDES_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return fallback;
    const doc = parsed as Record<string, unknown>;
    if (!Array.isArray(doc.guides)) return fallback;
    const sanitized = doc.guides
      .map(sanitizeGuideItem)
      .filter((g): g is BlogGuide => Boolean(g));
    if (sanitized.length === 0) return fallback;
    return {
      version: typeof doc.version === 'number' ? doc.version : 1,
      updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : fallback.updatedAt,
      guides: sanitized,
    };
  } catch {
    return fallback;
  }
}

export function saveGuidesDocument(doc: GuidesDocument): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUIDES_STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetGuidesDocument(): GuidesDocument {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(GUIDES_STORAGE_KEY);
  }
  return getDefaultDocument();
}

export function hasCustomGuidesChanges(doc: GuidesDocument): boolean {
  const def = getDefaultDocument();
  return JSON.stringify(doc.guides) !== JSON.stringify(def.guides);
}

export function downloadGuidesJson(doc: GuidesDocument): void {
  const payload = JSON.stringify(doc, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `clorzilla-guides-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedGuidesJson(rawText: string): GuidesDocument {
  const parsed = JSON.parse(rawText) as unknown;
  let list: unknown[] = [];
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).guides)) {
    list = (parsed as Record<string, unknown>).guides as unknown[];
  } else {
    throw new Error('Invalid JSON structure. Expected an object with a "guides" array.');
  }

  const guides = list.map(sanitizeGuideItem).filter((g): g is BlogGuide => Boolean(g));
  if (guides.length === 0) {
    throw new Error('No valid guide entries were found inside this JSON file.');
  }

  // Deduplicate slugs safely
  const seen = new Set<string>();
  const uniqueGuides = guides.map((g) => {
    let uniqueSlug = g.slug;
    let counter = 2;
    while (seen.has(uniqueSlug)) {
      uniqueSlug = `${g.slug}-${counter++}`;
    }
    seen.add(uniqueSlug);
    return { ...g, slug: uniqueSlug };
  });

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    guides: uniqueGuides,
  };
}

export function buildGuidesSitemapSnippet(doc: GuidesDocument, origin = 'https://clorzilla.com'): string {
  const cleanOrigin = origin.replace(/\/$/, '');
  const published = doc.guides.filter((g) => g.status === 'Published');
  const lines = [
    `  <url>`,
    `    <loc>${cleanOrigin}/guides</loc>`,
    `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>`,
    `    <changefreq>weekly</changefreq>`,
    `    <priority>0.85</priority>`,
    `  </url>`,
    ...published.map(
      (g) => `  <url>\n    <loc>${cleanOrigin}/guides/${g.slug}</loc>\n    <lastmod>${g.updatedAt}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    ),
  ];
  return lines.join('\n');
}
