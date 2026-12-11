import { getCategorySeoContent } from '../data/category-seo';
import guidesDocument from '../data/guides.json';
import type { BlogGuide } from '../data/guides-store';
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

  // Interactive Tool: Letter Tracing Worksheet Generator (/tools/letter-tracing-generator)
  if (rest[0] === 'tools' && rest[1] === 'letter-tracing-generator') {
    const path = '/tools/letter-tracing-generator';
    const description =
      'Generate custom printable letter tracing worksheets in Print Dashed, Dotted Trace, or Cursive Dashed. Free 300 DPI PDF downloads in US Letter and A4 with no sign-up.';
    return {
      title: 'Free Letter Tracing Worksheet Generator (300 DPI PDF) | Clorzilla',
      description,
      locale: 'en',
      ogLocale: 'en_US',
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Clorzilla Free Letter Tracing Worksheet Generator in US Letter and A4',
      alternates: [],
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Clorzilla Letter Tracing Worksheet Generator',
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            url: `${base}${path}`,
            description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/en/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Letter Tracing Worksheet Generator',
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Are the generated letter tracing PDFs really free for teachers and parents?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Every worksheet you generate on Clorzilla is 100% free to download and print at 300 DPI for home practice, homeschooling, preschool, kindergarten, and classroom binders with no sign-up or paywall.',
                },
              },
              {
                '@type': 'Question',
                name: 'Which paper size and printer settings should I choose for crisp dotted lines?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Select US Letter (8.5 × 11 in) for North America or A4 (210 × 297 mm) for international printers. In your print dialog, choose "Actual Size" or "100% Scale" so the primary 3-line handwriting guides keep accurate spacing for young learners.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I create custom name tracing sheets or multi-page A–Z alphabet packs?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Click the "My Name" preset to type your child’s first and last name, or pick "A–Z Uppercase" or "a–z Lowercase" to automatically paginate the full alphabet into a single multi-page printable PDF.',
                },
              },
            ],
          },
        ],
      },
    };
  }

  // Interactive Tool: Printable Maze Generator (/tools/maze-generator)
  if (rest[0] === 'tools' && rest[1] === 'maze-generator') {
    const path = '/tools/maze-generator';
    const description =
      'Create free printable mazes in Rectangle, Circle, Triangle, Heart, and Star shapes with custom difficulty, answer keys, and 300 DPI US Letter or A4 PDF export.';
    return {
      title: 'Free Printable Maze Generator with Answer Key (300 DPI PDF) | Clorzilla',
      description,
      locale: 'en',
      ogLocale: 'en_US',
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Clorzilla Free Printable Maze Generator with Answer Key in US Letter and A4',
      alternates: [],
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Clorzilla Printable Maze Generator',
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            url: `${base}${path}`,
            description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/en/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Printable Maze Generator',
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Is every generated maze guaranteed to have a valid solution?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Whether you pick a Rectangle, Circle, Triangle, Heart, or Star shape, our generator verifies the connected grid before carving passages with a spanning-tree algorithm, guaranteeing one unique, 100% solvable path from Start to Finish.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I print or download an Answer Key along with the maze worksheet?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Switch to the "Answer Key" tab at the top of the preview to inspect the red solution path anytime, and keep "Include Answer Key as Page 2 in PDF" checked so your downloaded 300 DPI PDF automatically includes both the puzzle and the answer sheet.',
                },
              },
              {
                '@type': 'Question',
                name: 'Which difficulty and algorithm are best for preschool vs. older kids?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'For ages 3–5, choose Preschool difficulty with Winding Paths so hallways stay wide and easy to trace with crayons. Older kids and puzzle fans can step up to Challenge or Expert difficulty and try Long Corridors (Hunt-and-Kill) or Branching (Kruskal’s) for trickier dead ends.',
                },
              },
              {
                '@type': 'Question',
                name: 'Are Clorzilla printable mazes free for classrooms and homeschool binders?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. All mazes generated on Clorzilla are completely free to download and print in US Letter or A4 at 300 DPI with crisp black ink-friendly walls and no sign-up or paywall.',
                },
              },
            ],
          },
        ],
      },
    };
  }

  // Interactive Tool: Math Worksheet Generator (/tools/math-worksheet-generator)
  if (rest[0] === 'tools' && rest[1] === 'math-worksheet-generator') {
    const path = '/tools/math-worksheet-generator';
    const description =
      'Create free printable math practice worksheets for addition, subtraction, multiplication, division, and mixed drills with instant answer keys in 300 DPI US Letter or A4 PDF.';
    return {
      title: 'Free Math Worksheet Generator with Answer Key (300 DPI PDF) | Clorzilla',
      description,
      locale: 'en',
      ogLocale: 'en_US',
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Clorzilla Free Math Worksheet Generator with Answer Key in US Letter and A4',
      alternates: [],
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Clorzilla Math Worksheet Generator',
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            url: `${base}${path}`,
            description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/en/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Math Worksheet Generator',
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Does the Math Worksheet Generator include an Answer Key?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Switch to the "Answer Key" tab above the live preview to check every answer instantly, and keep "Include Answer Key as Page 2 in PDF" checked so your downloaded 300 DPI PDF automatically includes both the student worksheet and a matching answer key.',
                },
              },
              {
                '@type': 'Question',
                name: 'How do the kid-friendly Subtraction and Division rules work?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Both smart rules are enabled by default. "No negative answers" ensures the first number in every subtraction problem is always greater than or equal to the second number, and "Whole numbers only" generates clean divisible pairs with zero remainders for elementary learners.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I mix multiple math operations or customize the number range?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Select any combination of Addition (+), Subtraction (−), Multiplication (×), and Division (÷), or tap "Mixed" to balance all four evenly across the page. You can start from Kindergarten through Grade 3+ presets or enter custom Min and Max numbers up to 999.',
                },
              },
              {
                '@type': 'Question',
                name: 'Are these printable math worksheets free for classrooms and homeschoolers?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Every worksheet you generate on Clorzilla is completely free to download and print at 300 DPI in US Letter or A4 format for home practice, tutoring, homeschooling, and classrooms with no sign-up or paywall.',
                },
              },
            ],
          },
        ],
      },
    };
  }

  // Interactive Tool: Free Printable Lined Paper Generator (/tools/lined-paper-generator)
  if (rest[0] === 'tools' && rest[1] === 'lined-paper-generator') {
    const path = '/tools/lined-paper-generator';
    const description =
      'Generate free printable Wide Ruled, College Ruled, Primary 3-Line, Graph, Dot Grid, Cornell Notes, Music Manuscript, and Engineering Grid paper in ruler-accurate vector PDF.';
    return {
      title: 'Free Printable Lined Paper Generator (Vector PDF & PNG) | Clorzilla',
      description,
      locale: 'en',
      ogLocale: 'en_US',
      ogType: 'website',
      path,
      canonicalUrl: `${base}${path}`,
      robots: 'index, follow, max-image-preview:large',
      image: resolveSocialImageUrl(undefined, base),
      imageAlt: 'Clorzilla Free Printable Lined Paper Generator in A4, US Letter, and US Legal',
      alternates: [],
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Clorzilla Free Printable Lined Paper Generator',
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            url: `${base}${path}`,
            description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/en/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Lined Paper Generator',
                item: `${base}${path}`,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What is the exact difference between Wide Ruled and College Ruled paper?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Wide Ruled paper uses 8.7 mm (11/32 inch) line spacing, giving elementary students and people with larger handwriting more vertical room. College Ruled paper uses tighter 7.1 mm (9/32 inch) spacing so middle school, high school, and university students can fit more notes per page.',
                },
              },
              {
                '@type': 'Question',
                name: 'Will the printed lines and 5mm grid match a real physical ruler?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Our PDF generator writes true vector lines at exact physical millimeter coordinates for A4, US Letter, and US Legal paper. Simply choose "Actual Size" or "100% Scale" in your print dialog (and turn off "Fit to Page") for ruler-accurate spacing.',
                },
              },
              {
                '@type': 'Question',
                name: 'How do I hide the vertical margin line on lined or graph paper?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Drag the "Margin Offset" slider all the way down to 0px. Setting Margin Offset to 0 completely hides the vertical margin line, giving you edge-to-edge ruled lines or a full uninterrupted grid.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I download a multi-page PDF with automatic page numbers?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Select 1, 2, 3, 5, or 10 Pages under "Download Pages Count" and check "Include Page Numbers". Your printable vector PDF will automatically include numbered pages (e.g., Page 1 of 5) ready for binders and notebooks.',
                },
              },
              {
                '@type': 'Question',
                name: 'Are these printable lined, graph, Cornell, and music sheets free to use?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Every template on Clorzilla—including Wide Ruled, College Ruled, Primary & Kindergarten 3-line paper, Graph, Dot Grid, Cornell Notes, Music Manuscript, and Engineering Grid—is 100% free for personal, classroom, and homeschool printing with no sign-up.',
                },
              },
            ],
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
