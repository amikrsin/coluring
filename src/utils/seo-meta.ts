import { getCategorySeoContent } from '../data/category-seo';
import guidesDocument from '../data/guides.json';
import type { BlogGuide } from '../data/guides-store';
import { getLetterTracingPath, getTracingLocalePack } from '../data/letter-tracing-i18n';
import { getMazeLocalePack, getMazeToolPath } from '../data/maze-i18n';
import { getMathLocalePack, getMathToolPath } from '../data/math-i18n';
import { getLinedPaperLocalePack, getLinedPaperToolPath } from '../data/lined-paper-i18n';
import { getToolsIndexLocalePack, getToolsIndexPath } from '../data/tools-index-i18n';
import { SEED_PACKS } from '../data/seed-data';
import {
  SUPPORTED_LOCALES,
  TRANSLATIONS,
  getText,
  isValidLocale,
} from '../i18n/translations';
import { Locale, StaticCatalogDocument } from '../types';

export const SITE_NAME = 'Clorzilla';
export const DEFAULT_SITE_ORIGIN = 'https://clorzilla.com';
export const DEFAULT_OG_IMAGE_PATH = '/og-cover.jpg';
export const DEFAULT_OG_IMAGE_WIDTH = 1376;
export const DEFAULT_OG_IMAGE_HEIGHT = 768;
export const DEFAULT_OG_IMAGE_TYPE = 'image/jpeg';

export const OG_LOCALE_MAP: Record<Locale, string> = {
  en: 'en_US',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_BR',
  it: 'it_IT',
  nl: 'nl_NL',
  pl: 'pl_PL',
};

export interface HreflangAlternate {
  hreflang: string;
  href: string;
}

export interface ResolvedSocialImage {
  url: string;
  isDefaultCover: boolean;
  width?: number;
  height?: number;
  type?: string;
}

export interface ResolvedSeoMeta {
  title: string;
  description: string;
  locale: Locale;
  ogLocale: string;
  ogType: 'website' | 'article';
  path: string;
  canonicalUrl: string;
  robots: string;
  image: ResolvedSocialImage;
  imageAlt: string;
  alternates: HreflangAlternate[];
  jsonLd?: Record<string, unknown>;
}

const LEGAL_SEO_META: Record<string, { title: string; description: string }> = {
  'privacy-policy': {
    title: 'Privacy Policy – Clorzilla Free Printable Coloring Pages',
    description:
      'Clorzilla collects no personal accounts or logins. Print Set selections stay in your browser localStorage, and third-party ad partners may use cookies.',
  },
  'terms-of-use': {
    title: 'Terms of Use – Clorzilla Free Printable Coloring Pages',
    description:
      'All Clorzilla coloring pages and worksheets are free for personal, home, and classroom printing. Commercial redistribution or resale is prohibited.',
  },
  dmca: {
    title: 'DMCA & Copyright Policy – Clorzilla',
    description:
      'Read Clorzilla copyright ownership information and how to submit a formal DMCA takedown notice.',
  },
  about: {
    title: 'About Clorzilla – Free 300 DPI Printable Coloring Pages',
    description:
      'Learn about Clorzilla’s mission to deliver free 300 DPI printable coloring pages, worksheets, and browser-based online coloring for families and classrooms.',
  },
  contact: {
    title: 'Contact Clorzilla – Support, Requests & Inquiries',
    description:
      'Get in touch with the Clorzilla team for coloring sheet requests, classroom questions, bug reports, or copyright inquiries.',
  },
};

function slugifySimple(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function normalizeOrigin(origin?: string): string {
  const clean = (origin || DEFAULT_SITE_ORIGIN).trim().replace(/\/+$/, '');
  return clean || DEFAULT_SITE_ORIGIN;
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function guessRasterMime(urlPath: string): string | undefined {
  const lower = urlPath.split('?')[0].toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return undefined;
}

/**
 * Resolves a social share image URL that WhatsApp, Facebook, X/Twitter, Pinterest,
 * Slack, Discord, and LinkedIn crawlers can actually render.
 * SVG and PDF URLs are rejected by social scrapers, so those fall back cleanly to /og-cover.jpg.
 */
export function resolveSocialImageUrl(
  candidateUrl: string | undefined | null,
  origin?: string
): ResolvedSocialImage {
  const base = normalizeOrigin(origin);
  const raw = (candidateUrl || '').trim();

  if (raw) {
    const cleanPath = raw.split('?')[0].toLowerCase();
    const isRaster =
      cleanPath.endsWith('.webp') ||
      cleanPath.endsWith('.png') ||
      cleanPath.endsWith('.jpg') ||
      cleanPath.endsWith('.jpeg');

    if (isRaster) {
      let absoluteUrl = '';
      if (raw.startsWith('https://') || raw.startsWith('http://')) {
        absoluteUrl = raw;
      } else if (raw.startsWith('/') && !raw.startsWith('//')) {
        absoluteUrl = `${base}${raw}`;
      }
      if (absoluteUrl) {
        return {
          url: absoluteUrl,
          isDefaultCover: false,
          type: guessRasterMime(cleanPath),
        };
      }
    }
  }

  return {
    url: `${base}${DEFAULT_OG_IMAGE_PATH}`,
    isDefaultCover: true,
    width: DEFAULT_OG_IMAGE_WIDTH,
    height: DEFAULT_OG_IMAGE_HEIGHT,
    type: DEFAULT_OG_IMAGE_TYPE,
  };
}

export function buildLocaleAlternates(
  restPath: string,
  origin?: string
): HreflangAlternate[] {
  const base = normalizeOrigin(origin);
  const suffix = restPath.replace(/^\/+/, '');
  const list: HreflangAlternate[] = SUPPORTED_LOCALES.map((loc) => ({
    hreflang: loc.code,
    href: suffix ? `${base}/${loc.code}/${suffix}` : `${base}/${loc.code}/`,
  }));
  list.push({
    hreflang: 'x-default',
    href: suffix ? `${base}/en/${suffix}` : `${base}/en/`,
  });
  return list;
}

export function resolveEdgePageSeo(
  pathname: string,
  search: string,
  origin: string,
  catalogDoc: StaticCatalogDocument
): ResolvedSeoMeta {
  const base = normalizeOrigin(origin);
  const parts = pathname.split('/').filter(Boolean);
  let locale: Locale = 'en';
  let rest = parts;

  if (parts.length > 0 && isValidLocale(parts[0])) {
    locale = parts[0];
    rest = parts.slice(1);
  }

  const t = TRANSLATIONS[locale] || TRANSLATIONS.en;
  const ogLocale = OG_LOCALE_MAP[locale] || 'en_US';
  const params = new URLSearchParams(search);

  // Admin route (noindex)
  if (rest[0] === 'admin') {
    const path = '/admin';
    return {
      title: 'Admin Catalog Manager | Clorzilla',
      description: 'Manage Clorzilla coloring pages, categories, and Cloudflare R2 assets.',
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'noindex, nofollow',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Clorzilla printable coloring pages catalog',
      alternates: [],
    };
  }

  // Legal & Trust pages
  if (rest[0] && LEGAL_SEO_META[rest[0]]) {
    const slug = rest[0];
    const meta = LEGAL_SEO_META[slug];
    const path = `/${slug}`;
    return {
      title: meta.title,
      description: meta.description,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: `${SITE_NAME} – Free Printable Coloring Pages`,
      alternates: [],
    };
  }

  // Interactive Tools Directory Index (/tools & /:locale/tools across all 8 languages)
  if (rest[0] === 'tools' && !rest[1]) {
    const pack = getToolsIndexLocalePack(locale);
    const tracingPack = getTracingLocalePack(locale);
    const path = getToolsIndexPath(locale);
    const alternates: HreflangAlternate[] = [
      ...SUPPORTED_LOCALES.map((l) => ({
        hreflang: l.code,
        href: `${base}${getToolsIndexPath(l.code)}`,
      })),
      {
        hreflang: 'x-default',
        href: `${base}${getToolsIndexPath('en')}`,
      },
    ];
    return {
      title: pack.seo.title,
      description: pack.seo.description,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: pack.seo.imageAlt,
      alternates,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: pack.heading,
            description: pack.seo.description,
            inLanguage: locale,
            url: `${base}${path}`,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: tracingPack.ui.home,
                item: `${base}/${locale}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: tracingPack.ui.tools,
                item: `${base}${path}`,
              },
            ],
          },
        ],
      },
    };
  }

  // Interactive Tool: Letter Tracing Worksheet Generator (all 8 languages)
  if (rest[0] === 'tools' && rest[1] === 'letter-tracing-generator') {
    const pack = getTracingLocalePack(locale);
    const path = getLetterTracingPath(locale);
    const alternates: HreflangAlternate[] = [
      ...SUPPORTED_LOCALES.map((l) => ({
        hreflang: l.code,
        href: `${base}${getLetterTracingPath(l.code)}`,
      })),
      {
        hreflang: 'x-default',
        href: `${base}${getLetterTracingPath('en')}`,
      },
    ];
    return {
      title: pack.seo.title,
      description: pack.seo.description,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: pack.seo.imageAlt,
      alternates,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: pack.seo.appName,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            inLanguage: locale,
            url: `${base}${path}`,
            description: pack.seo.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: pack.ui.home, item: `${base}/${locale}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: pack.ui.pageTitle,
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            inLanguage: locale,
            mainEntity: pack.seo.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ],
      },
    };
  }

  // Interactive Tool: Printable Maze Generator (all 8 languages)
  if (rest[0] === 'tools' && rest[1] === 'maze-generator') {
    const pack = getMazeLocalePack(locale);
    const path = getMazeToolPath(locale);
    const alternates: HreflangAlternate[] = [
      ...SUPPORTED_LOCALES.map((l) => ({
        hreflang: l.code,
        href: `${base}${getMazeToolPath(l.code)}`,
      })),
      {
        hreflang: 'x-default',
        href: `${base}${getMazeToolPath('en')}`,
      },
    ];
    return {
      title: pack.seo.title,
      description: pack.seo.description,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: pack.seo.imageAlt,
      alternates,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: pack.seo.appName,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            inLanguage: locale,
            url: `${base}${path}`,
            description: pack.seo.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: pack.ui.breadcrumbHome,
                item: `${base}/${locale}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: pack.ui.breadcrumbCurrent,
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            inLanguage: locale,
            mainEntity: pack.seo.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ],
      },
    };
  }

  // Interactive Tool: Math Worksheet Generator (all 8 languages)
  if (rest[0] === 'tools' && rest[1] === 'math-worksheet-generator') {
    const pack = getMathLocalePack(locale);
    const path = getMathToolPath(locale);
    const alternates: HreflangAlternate[] = [
      ...SUPPORTED_LOCALES.map((l) => ({
        hreflang: l.code,
        href: `${base}${getMathToolPath(l.code)}`,
      })),
      {
        hreflang: 'x-default',
        href: `${base}${getMathToolPath('en')}`,
      },
    ];
    return {
      title: pack.seo.title,
      description: pack.seo.description,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: pack.seo.imageAlt,
      alternates,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: pack.seo.appName,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            inLanguage: locale,
            url: `${base}${path}`,
            description: pack.seo.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: pack.ui.breadcrumbHome,
                item: `${base}/${locale}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: pack.ui.breadcrumbCurrent,
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            inLanguage: locale,
            mainEntity: pack.seo.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ],
      },
    };
  }

  // Interactive Tool: Free Printable Lined Paper Generator (all 8 languages)
  if (rest[0] === 'tools' && rest[1] === 'lined-paper-generator') {
    const pack = getLinedPaperLocalePack(locale);
    const path = getLinedPaperToolPath(locale);
    const alternates: HreflangAlternate[] = [
      ...SUPPORTED_LOCALES.map((l) => ({
        hreflang: l.code,
        href: `${base}${getLinedPaperToolPath(l.code)}`,
      })),
      {
        hreflang: 'x-default',
        href: `${base}${getLinedPaperToolPath('en')}`,
      },
    ];
    return {
      title: pack.seo.title,
      description: pack.seo.description,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: pack.seo.imageAlt,
      alternates,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: pack.seo.appName,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            inLanguage: locale,
            url: `${base}${path}`,
            description: pack.seo.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: pack.ui.breadcrumbHome,
                item: `${base}/${locale}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: pack.ui.breadcrumbCurrent,
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            inLanguage: locale,
            mainEntity: pack.seo.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ],
      },
    };
  }

  // Blog & Guides Listing (/guides) and Single Guide Pages (/guides/:slug)
  if (rest[0] === 'guides') {
    const publishedGuides = ((guidesDocument.guides || []) as BlogGuide[]).filter(
      (g) => g.status === 'Published'
    );
    if (rest[1]) {
      const guideSlug = safeDecodeURIComponent(rest[1]);
      const guide = publishedGuides.find((g) => g.slug === guideSlug);
      if (guide) {
        const path = `/guides/${guide.slug}`;
        const metaTitle = (guide.seo?.metaTitle || `${guide.title} | Clorzilla`).trim();
        const metaDesc = (guide.seo?.metaDescription || guide.excerpt).trim().slice(0, 160);
        const image = resolveSocialImageUrl(guide.featuredImage, base);
        const graph: Array<Record<string, unknown>> = [
          {
            '@type': 'Article',
            headline: guide.title,
            description: metaDesc,
            articleSection: guide.category,
            author: {
              '@type': 'Organization',
              name: guide.author || 'Clorzilla Editorial Team',
              url: base,
            },
            publisher: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: base,
            },
            datePublished: guide.publishedAt,
            dateModified: guide.updatedAt || guide.publishedAt,
            image: image.url,
            mainEntityOfPage: `${base}${path}`,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/en/` },
              { '@type': 'ListItem', position: 2, name: 'Guides', item: `${base}/guides` },
              { '@type': 'ListItem', position: 3, name: guide.title, item: `${base}${path}` },
            ],
          },
        ];
        if (guide.faqs && guide.faqs.length > 0) {
          graph.push({
            '@type': 'FAQPage',
            mainEntity: guide.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          });
        }
        return {
          title: metaTitle,
          description: metaDesc,
          locale: 'en',
          ogLocale: 'en_US',
          ogType: 'article',
          path,
          canonicalUrl: `${base}${path}`,
          robots: 'index, follow, max-image-preview:large',
          image,
          imageAlt: guide.featuredImageAlt || guide.title,
          alternates: [],
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': graph,
          },
        };
      }
    }

    const path = '/guides';
    const description =
      'Practical printing guides, coloring tips, classroom activity ideas, and screen-free parenting advice from the Clorzilla Editorial Team.';
    return {
      title: 'Coloring & Printing Guides – Tips for Parents, Kids & Classrooms | Clorzilla',
      description,
      locale: 'en',
      ogLocale: 'en_US',
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Clorzilla Coloring and Printing Guides',
      alternates: [],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Clorzilla Coloring & Printing Guides',
        description,
        url: `${base}${path}`,
        numberOfItems: publishedGuides.length,
      },
    };
  }

  // Individual Coloring Sheet Page (/page/:slug)
  if (rest[0] === 'page' && rest[1]) {
    const slug = safeDecodeURIComponent(rest[1]);
    const sheet = catalogDoc.sheets.find((s) => s.slug === slug || s.id === slug);
    if (sheet) {
      const catObj = catalogDoc.categories.find((c) => c.id === sheet.category);
      const categoryLabel =
        (t.categories as Record<string, string>)[sheet.category] ||
        catObj?.label ||
        sheet.category;
      const seoDesc = `${sheet.seoDescription} Download as a free 300 DPI US Letter & A4 PDF, print directly, or color online on Clorzilla.`.slice(
        0,
        158
      );
      const path = `/page/${sheet.slug}`;
      const image = resolveSocialImageUrl(sheet.previewWebpUrl || sheet.lineArtUrl, base);

      const breadcrumbItems: Array<{
        '@type': string;
        position: number;
        name: string;
        item: string;
      }> = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/${locale}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: categoryLabel,
          item: `${base}/${locale}/category/${sheet.category}`,
        },
      ];
      if (sheet.subcategory) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 3,
          name: sheet.subcategory,
          item: `${base}/${locale}/category/${sheet.category}/${slugifySimple(sheet.subcategory)}`,
        });
      }
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: breadcrumbItems.length + 1,
        name: sheet.title,
        item: `${base}${path}`,
      });

      return {
        title: `${sheet.title} – Free Printable PDF Coloring Page | Clorzilla`,
        description: seoDesc,
        locale,
        ogLocale,
        ogType: 'article',
        path,
        canonicalUrl: `${base}${path}`,
        robots: 'index, follow, max-image-preview:large',
        image,
        imageAlt: `${sheet.title} – Free Printable Coloring Page`,
        alternates: [],
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CreativeWork',
              name: sheet.title,
              description: seoDesc,
              inLanguage: locale,
              isAccessibleForFree: true,
              encodingFormat: 'application/pdf',
              image: image.url,
              thumbnailUrl: image.url,
              url: `${base}${path}`,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: breadcrumbItems,
            },
          ],
        },
      };
    }
  }

  // Curated Collection Pack Page (/:locale/coloring-pages/:slug)
  if (rest[0] === 'coloring-pages' && rest[1]) {
    const packSlug = safeDecodeURIComponent(rest[1]);
    const seedPack = SEED_PACKS.find((p) => p.slug === packSlug);
    const matchingSheets = catalogDoc.sheets.filter(
      (s) => s.packSlug === packSlug || (seedPack && seedPack.sheetIds.includes(s.slug))
    );
    if (seedPack || matchingSheets.length > 0) {
      const packTitle = seedPack
        ? getText(seedPack.title, locale)
        : `${packSlug.replace(/-/g, ' ')} Coloring Pages`;
      const packDesc = seedPack
        ? getText(seedPack.seoIntro, locale).slice(0, 158)
        : `Free printable ${packTitle} in 300 DPI US Letter and A4 PDF formats on Clorzilla.`;
      const leadImage = matchingSheets.find((s) =>
        Boolean(resolveSocialImageUrl(s.previewWebpUrl, base).isDefaultCover === false)
      );
      const image = resolveSocialImageUrl(leadImage?.previewWebpUrl, base);
      const path = `/${locale}/coloring-pages/${packSlug}`;

      return {
        title: `${packTitle} – Free Printable PDF | Clorzilla`,
        description: packDesc,
        locale,
        ogLocale,
        ogType: 'website',
        path,
        canonicalUrl: `${base}${path}`,
        robots: 'index, follow, max-image-preview:large',
        image,
        imageAlt: `${packTitle} – Clorzilla Printable Coloring Pack`,
        alternates: buildLocaleAlternates(`coloring-pages/${packSlug}`, base),
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: packTitle,
          description: packDesc,
          inLanguage: locale,
          numberOfItems: matchingSheets.length,
          url: `${base}${path}`,
        },
      };
    }
  }

  // Category & Sub-Category Pages (/:locale/category/:cat[/:sub])
  if (rest[0] === 'category' && rest[1]) {
    const categoryId = safeDecodeURIComponent(rest[1]);
    const subSlug = rest[2] ? safeDecodeURIComponent(rest[2]) : undefined;
    const catObj = catalogDoc.categories.find((c) => c.id === categoryId);
    const categoryLabel =
      (t.categories as Record<string, string>)[categoryId] || catObj?.label || categoryId;
    const catSheets = catalogDoc.sheets.filter((s) => s.category === categoryId);
    const matchedSub = subSlug
      ? catSheets.find((s) => s.subcategory && slugifySimple(s.subcategory) === slugifySimple(subSlug))
          ?.subcategory
      : undefined;
    const visibleSheets = matchedSub
      ? catSheets.filter((s) => s.subcategory === matchedSub)
      : catSheets;
    const catSeo = getCategorySeoContent(
      categoryId,
      categoryLabel,
      visibleSheets.length,
      matchedSub
    );
    const restPath = matchedSub
      ? `category/${categoryId}/${slugifySimple(matchedSub)}`
      : `category/${categoryId}`;
    const path = `/${locale}/${restPath}`;
    const leadRaster = visibleSheets.find(
      (s) => !resolveSocialImageUrl(s.previewWebpUrl, base).isDefaultCover
    );
    const image = resolveSocialImageUrl(leadRaster?.previewWebpUrl, base);

    return {
      title: catSeo.metaTitle,
      description: catSeo.metaDescription,
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image,
      imageAlt: matchedSub
        ? `Free Printable ${matchedSub} (${categoryLabel}) Coloring Pages`
        : `Free Printable ${categoryLabel} Coloring Pages`,
      alternates: buildLocaleAlternates(restPath, base),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: matchedSub
          ? `Free Printable ${matchedSub} (${categoryLabel}) Coloring Pages`
          : `Free Printable ${categoryLabel} Coloring Pages`,
        description: catSeo.metaDescription,
        inLanguage: locale,
        numberOfItems: visibleSheets.length,
        url: `${base}${path}`,
      },
    };
  }

  // Top Picks
  if (rest[0] === 'top') {
    const path = `/${locale}/top`;
    return {
      title: 'Top Printable Coloring Pages – Most Popular 300 DPI PDFs | Clorzilla',
      description:
        'Browse the most popular free printable coloring pages for kids and adults in crisp 300 DPI US Letter and A4 PDF formats.',
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Most popular free printable coloring pages on Clorzilla',
      alternates: buildLocaleAlternates('top', base),
    };
  }

  // Trending
  if (rest[0] === 'trending') {
    const path = `/${locale}/trending`;
    return {
      title: 'Trending Coloring Pages This Week – Free Printable PDFs | Clorzilla',
      description:
        'Discover trending printable coloring packs and seasonal activity sheets ready to print in 300 DPI or color online for free.',
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Trending free printable coloring packs on Clorzilla',
      alternates: buildLocaleAlternates('trending', base),
    };
  }

  // Search results (noindex, follow to avoid thin search-page indexing)
  if (rest[0] === 'search') {
    const q = (params.get('q') || '').trim();
    const path = `/${locale}/search${q ? `?q=${encodeURIComponent(q)}` : ''}`;
    return {
      title: q
        ? `Search "${q}" Coloring Pages | Clorzilla`
        : 'Search Free Coloring Pages | Clorzilla',
      description:
        'Search free printable 300 DPI coloring sheets, worksheets, and seasonal packs on Clorzilla.',
      locale,
      ogLocale,
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'noindex, follow',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Search free printable coloring pages on Clorzilla',
      alternates: [],
    };
  }

  // Homepage
  const homePath = `/${locale}/`;
  return {
    title: 'Clorzilla – Free Printable Coloring Pages & Color Online',
    description: t.hero.subtitle,
    locale,
    ogLocale,
    ogType: 'website',
    path: homePath,
    canonicalUrl: `${base}${homePath}`,
    robots: 'index, follow, max-image-preview:large',
    image: resolveSocialImageUrl(undefined, base),
    imageAlt: 'Clorzilla free printable coloring pages with colored pencils and crayons',
    alternates: buildLocaleAlternates('', base),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${base}${homePath}`,
      inLanguage: locale,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${base}/${locale}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Rewrites index.html <head> at the Cloudflare edge so WhatsApp, Facebook,
 * X/Twitter, Pinterest, Discord, Slack, LinkedIn, and search engine bots
 * receive exact page-specific Open Graph, Twitter Card, Canonical, and JSON-LD tags
 * without executing client-side JavaScript.
 */
export function injectSeoIntoHtml(html: string, meta: ResolvedSeoMeta): string {
  const safeLangAttr = `<html lang="${escapeHtmlAttr(meta.locale)}"`;
  let out = html.replace(/<html\s+lang="[^"]*"/i, () => safeLangAttr);

  // Strip static defaults we are replacing cleanly
  out = out
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="(?:description|robots|twitter:[^"]+)"[^>]*\/?>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*\/?>\s*/gi, '')
    .replace(/<link\s+rel="(?:canonical|alternate)"[^>]*\/?>\s*/gi, '');

  const tags: string[] = [
    `<title>${escapeHtmlText(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    ...meta.alternates.map(
      (alt) =>
        `<link rel="alternate" hreflang="${escapeHtmlAttr(alt.hreflang)}" href="${escapeHtmlAttr(alt.href)}" />`
    ),
    `<meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${escapeHtmlAttr(meta.ogLocale)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(meta.image.url)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtmlAttr(meta.image.url)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.imageAlt)}" />`,
  ];

  if (meta.image.type) {
    tags.push(`<meta property="og:image:type" content="${escapeHtmlAttr(meta.image.type)}" />`);
  }
  if (meta.image.width && meta.image.height) {
    tags.push(`<meta property="og:image:width" content="${meta.image.width}" />`);
    tags.push(`<meta property="og:image:height" content="${meta.image.height}" />`);
  }

  tags.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(meta.image.url)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.imageAlt)}" />`
  );

  if (meta.jsonLd) {
    const safeJson = JSON.stringify(meta.jsonLd)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    tags.push(`<script id="colorworld-dynamic-jsonld" type="application/ld+json">${safeJson}</script>`);
  }

  const block = `\n    ${tags.join('\n    ')}\n  `;
  return out.replace(/<\/head>/i, () => `${block}</head>`);
}
