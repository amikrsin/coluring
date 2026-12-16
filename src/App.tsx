import React, {
  Suspense,
  lazy,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import {
  Search,
  TrendingUp,
  Sparkles,
  Trophy,
  ArrowRight,
  Layers,
  Filter,
  Upload,
  Paintbrush,
  BookOpen,
  Check,
} from 'lucide-react';
import {
  CategoryId,
  ColoringSheet,
  Locale,
  PaperSize,
  SheetPersonalization,
  StaticCatalogDocument,
  ThemeMode,
} from './types';
import {
  SUPPORTED_LOCALES,
  TRANSLATIONS,
  getText,
  isValidLocale,
} from './i18n/translations';
import {
  buildStorefrontCatalog,
  loadCatalogDocument,
  normalizeThemeLabel,
  resetCatalogDocument,
  saveCatalogDocument,
  slugify,
} from './data/catalog-store';
import { getCategorySeoContent } from './data/category-seo';
import { fetchLiveCatalogFromD1 } from './utils/cloudflare-admin';
import { buildLocaleAlternates, resolveSocialImageUrl } from './utils/seo-meta';
import { useSeo } from './hooks/useSeo';
import { Header } from './components/Header';
import { HolidayStrip } from './components/HolidayStrip';
import { PackCard } from './components/PackCard';
import { SheetCard } from './components/SheetCard';
import { AdSlot } from './components/AdSlot';
import { PackDetailView } from './components/PackDetailView';
import { SheetDetailView } from './components/SheetDetailView';
import { CategoryPageView } from './components/CategoryPageView';
import { TopPagesView } from './components/TopPagesView';
import { TrendingPagesView } from './components/TrendingPagesView';
import { PaginationBar } from './components/PaginationBar';
import { LazyChunkErrorBoundary } from './components/LazyChunkErrorBoundary';
import { PrintSetDrawer } from './components/PrintSetDrawer';
import { FloatingPrintSetBar } from './components/FloatingPrintSetBar';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LegalPageSlug, LegalPageView } from './components/LegalPages';
import { ColoringGuidesSection } from './components/ColoringGuidesSection';
import { GuidesListingView } from './components/GuidesListingView';
import { GuideArticleView } from './components/GuideArticleView';
import { LetterTracingGeneratorView } from './components/LetterTracingGeneratorView';
import { ToolsIndexView } from './components/ToolsIndexView';
import { getLetterTracingPath, getTracingLocalePack } from './data/letter-tracing-i18n';
import { getToolsIndexLocalePack, getToolsIndexPath } from './data/tools-index-i18n';
import { getMazeLocalePack, getMazeToolPath } from './data/maze-i18n';
import { getMathLocalePack, getMathToolPath } from './data/math-i18n';
import { getLinedPaperLocalePack, getLinedPaperToolPath } from './data/lined-paper-i18n';
import { MazeGeneratorView } from './components/MazeGeneratorView';
import { MathWorksheetGeneratorView } from './components/MathWorksheetGeneratorView';
import { LinedPaperGeneratorView } from './components/LinedPaperGeneratorView';
import { WorksheetGeneratorsSection } from './components/WorksheetGeneratorsSection';
import { UploadLineCleanModal } from './components/UploadLineCleanModal';
import {
  GuidesDocument,
  loadGuidesDocument,
  resetGuidesDocument,
  saveGuidesDocument,
} from './data/guides-store';
import { resolveGuideFeaturedImage } from './utils/guide-covers';
import {
  CookieConsentBanner,
  loadCookieConsent,
  saveCookieConsent,
} from './components/CookieConsentBanner';

// Lazy-load AdminDashboard so AWS S3 SDK & pdf-lib stay completely out of the storefront bundle
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  }))
);

// Lazy-load ColorOnlineModal so canvas/line-art mask processing only loads when the studio is opened
const ColorOnlineModal = lazy(() =>
  import('./components/ColorOnlineModal').then((m) => ({
    default: m.ColorOnlineModal,
  }))
);

const STORAGE_PAPER = 'colorworld_paper_size';
const STORAGE_THEME = 'colorworld_theme';
const STORAGE_PRINT_SET = 'colorworld_print_set';
const STORAGE_PRINT_SET_PERSONALIZATIONS = 'colorworld_print_set_personalizations';
const STORAGE_LOCALE = 'colorworld_locale';

function getPreferredLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_LOCALE);
    if (saved && isValidLocale(saved)) return saved;
  } catch {
    // Ignore storage read errors
  }
  try {
    if (typeof navigator !== 'undefined') {
      const langs = Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
        ? [navigator.language]
        : [];
      for (const rawLang of langs) {
        const primary = String(rawLang || '').trim().toLowerCase().split('-')[0];
        if (isValidLocale(primary)) return primary;
      }
    }
  } catch {
    // Ignore navigator access errors
  }
  return 'en';
}

const POPULAR_TAGS: { label: Partial<Record<Locale, string>> & { en: string }; query: string }[] = [
  { label: { en: 'Dinosaurs', es: 'Dinosaurios', fr: 'Dinosaures', de: 'Dinosaurier', pt: 'Dinossauros', it: 'Dinosauri', nl: 'Dinosaurussen', pl: 'Dinozaury' }, query: 'dinosaurs' },
  { label: { en: 'Unicorns', es: 'Unicornios', fr: 'Licornes', de: 'Einhörner', pt: 'Unicórnios', it: 'Unicorni', nl: 'Eenhoorns', pl: 'Jednorożce' }, query: 'unicorns' },
  { label: { en: 'Christmas', es: 'Navidad', fr: 'Noël', de: 'Weihnachten', pt: 'Natal', it: 'Natale', nl: 'Kerst', pl: 'Święta' }, query: 'christmas' },
  { label: { en: 'Space', es: 'Espacio', fr: 'Espace', de: 'Weltraum', pt: 'Espaço', it: 'Spazio', nl: 'Ruimte', pl: 'Kosmos' }, query: 'space' },
  { label: { en: 'Mandalas', es: 'Mandalas', fr: 'Mandalas', de: 'Mandalas', pt: 'Mandalas', it: 'Mandala', nl: 'Mandala’s', pl: 'Mandale' }, query: 'mandalas' },
  { label: { en: 'Alphabet', es: 'Alfabeto', fr: 'Alphabet', de: 'Alphabet', pt: 'Alfabeto', it: 'Alfabeto', nl: 'Alfabet', pl: 'Alfabet' }, query: 'alphabet' },
  { label: { en: 'Race Cars', es: 'Coches', fr: 'Voitures', de: 'Autos', pt: 'Carros', it: 'Auto', nl: 'Auto’s', pl: 'Auta' }, query: 'cars' },
  { label: { en: 'Ocean', es: 'Océano', fr: 'Océan', de: 'Ozean', pt: 'Oceano', it: 'Oceano', nl: 'Oceaan', pl: 'Ocean' }, query: 'ocean' },
];

const LEGAL_SLUGS = new Set<LegalPageSlug>([
  'privacy-policy',
  'terms-of-use',
  'dmca',
  'about',
  'contact',
]);

const LEGAL_SEO_META: Record<LegalPageSlug, { title: string; description: string }> = {
  'privacy-policy': {
    title: 'Privacy Policy – Clorzilla Free Printable Coloring Pages',
    description:
      'Clorzilla collects no personal accounts or logins. Print Set selections stay in your browser localStorage, and third-party ad networks like Google AdSense may use cookies.',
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

interface ParsedRoute {
  locale: Locale;
  view:
    | 'home'
    | 'pack'
    | 'sheet'
    | 'category'
    | 'top'
    | 'trending'
    | 'search'
    | 'admin'
    | 'legal'
    | 'guides'
    | 'guide'
    | 'tools-index'
    | 'tool-letter-tracing'
    | 'tool-maze'
    | 'tool-math'
    | 'tool-lined-paper';
  slug?: string;
  category?: CategoryId;
  guideCategory?: string;
  adminTab?: 'pages' | 'structure' | 'guides';
  subSlug?: string;
  sub?: string;
  query?: string;
  legalPage?: LegalPageSlug;
}

function safeDecodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseUrlPath(pathname: string, search: string): ParsedRoute {
  const parts = pathname.split('/').filter(Boolean);
  let locale: Locale = getPreferredLocale();
  let rest = parts;

  if (parts.length > 0 && isValidLocale(parts[0])) {
    locale = parts[0];
    rest = parts.slice(1);
  }

  const params = new URLSearchParams(search);
  const query = params.get('q') || '';
  const sub = params.get('sub') || '';
  const catParam = params.get('category') || '';

  if (rest.length === 0) {
    return { locale, view: 'home' };
  }
  if (rest[0] === 'admin') {
    const adminTab =
      rest[1] === 'guides'
        ? 'guides'
        : rest[1] === 'structure'
        ? 'structure'
        : 'pages';
    return { locale, view: 'admin', adminTab };
  }
  if (LEGAL_SLUGS.has(rest[0] as LegalPageSlug)) {
    return { locale, view: 'legal', legalPage: rest[0] as LegalPageSlug };
  }
  if (rest[0] === 'tools' && !rest[1]) {
    return { locale, view: 'tools-index' };
  }
  if (rest[0] === 'tools' && rest[1] === 'letter-tracing-generator') {
    return { locale, view: 'tool-letter-tracing' };
  }
  if (rest[0] === 'tools' && rest[1] === 'maze-generator') {
    return { locale, view: 'tool-maze' };
  }
  if (rest[0] === 'tools' && rest[1] === 'math-worksheet-generator') {
    return { locale, view: 'tool-math' };
  }
  if (rest[0] === 'tools' && rest[1] === 'lined-paper-generator') {
    return { locale, view: 'tool-lined-paper' };
  }
  if (rest[0] === 'guides') {
    if (rest[1]) {
      return { locale, view: 'guide', slug: safeDecodeSegment(rest[1]) };
    }
    return { locale, view: 'guides', guideCategory: catParam || undefined };
  }
  if (rest[0] === 'page' && rest[1]) {
    return { locale, view: 'sheet', slug: safeDecodeSegment(rest[1]) };
  }
  if (rest[0] === 'coloring-pages' && rest[1]) {
    return { locale, view: 'pack', slug: safeDecodeSegment(rest[1]) };
  }
  if (rest[0] === 'category' && rest[1]) {
    return {
      locale,
      view: 'category',
      category: safeDecodeSegment(rest[1]) as CategoryId,
      subSlug: rest[2] ? safeDecodeSegment(rest[2]) : undefined,
      sub: sub || undefined,
    };
  }
  if (rest[0] === 'top') {
    return { locale, view: 'top' };
  }
  if (rest[0] === 'trending') {
    return { locale, view: 'trending' };
  }
  if (rest[0] === 'search') {
    return { locale, view: 'search', query };
  }
  return { locale, view: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseUrlPath(window.location.pathname, window.location.search)
  );

  const [paperSize, setPaperSize] = useState<PaperSize>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PAPER);
      if (saved === 'a4' || saved === 'letter') return saved;
    } catch {
      // Ignore storage read errors
    }
    const locMeta = SUPPORTED_LOCALES.find((l) => l.code === route.locale);
    return locMeta?.defaultPaper || 'a4';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage read errors
    }
    return 'light';
  });

  const [printSetIds, setPrintSetIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PRINT_SET);
      if (raw === null) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((id): id is string => typeof id === 'string' && id.trim().length > 0 && id.length <= 120)
        .slice(0, 200);
    } catch {
      return [];
    }
  });

  const [printSetPersonalizations, setPrintSetPersonalizations] = useState<
    Record<string, SheetPersonalization>
  >(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PRINT_SET_PERSONALIZATIONS);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const allowedStyles = new Set(['bubble', 'tracing', 'solid', 'fancy']);
      const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype']);
      const clean: Record<string, SheetPersonalization> = {};
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (!key || key.length > 120 || forbiddenKeys.has(key)) continue;
        if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
        const entry = value as Record<string, unknown>;
        const topTitle = typeof entry.topTitle === 'string' ? entry.topTitle.slice(0, 80) : '';
        const bottomLine = typeof entry.bottomLine === 'string' ? entry.bottomLine.slice(0, 80) : '';
        const letterStyle =
          typeof entry.letterStyle === 'string' && allowedStyles.has(entry.letterStyle)
            ? (entry.letterStyle as SheetPersonalization['letterStyle'])
            : 'bubble';
        clean[key] = { topTitle, bottomLine, letterStyle };
      }
      return clean;
    } catch {
      return {};
    }
  });

  const [catalogDoc, setCatalogDoc] = useState<StaticCatalogDocument>(() =>
    loadCatalogDocument()
  );
  const [guidesDoc, setGuidesDoc] = useState<GuidesDocument>(() => loadGuidesDocument());
  const [heroSearch, setHeroSearch] = useState('');
  const [searchPage, setSearchPage] = useState(1);
  const [activeSheetModal, setActiveSheetModal] = useState<ColoringSheet | null>(null);
  const [pendingImageUpload, setPendingImageUpload] = useState<{
    fileName: string;
    cleanName: string;
    dataUrl: string;
  } | null>(null);
  const [printTrayOpen, setPrintTrayOpen] = useState(false);
  const [cookieBannerVisible, setCookieBannerVisible] = useState<boolean>(
    () => loadCookieConsent() === null
  );

  useEffect(() => {
    setSearchPage(1);
  }, [route.query, route.view]);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  const handleUpdateCatalogDoc = useCallback((next: StaticCatalogDocument) => {
    setCatalogDoc(next);
    saveCatalogDocument(next);
  }, []);

  const handleResetCatalogDoc = useCallback(() => {
    const fresh = resetCatalogDocument();
    setCatalogDoc(fresh);
  }, []);

  const handleUpdateGuidesDoc = useCallback((next: GuidesDocument) => {
    setGuidesDoc(next);
    saveGuidesDocument(next);
  }, []);

  const handleResetGuidesDoc = useCallback(() => {
    const fresh = resetGuidesDocument();
    setGuidesDoc(fresh);
  }, []);

  const handleUploadCustomFile = useCallback(async (file: File) => {
    const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
    const ALLOWED_MIME_TYPES = new Set([
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/svg+xml',
    ]);
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = /\.(pdf|png|jpe?g|webp|svg)$/i.test(lowerName);
    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return;
    }
    if ((file.type && !ALLOWED_MIME_TYPES.has(file.type)) || (!file.type && !hasAllowedExt)) {
      return;
    }

    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 120);

    try {
      if (isPdf) {
        const arrayBuffer = await file.arrayBuffer();
        const headerText = new TextDecoder('latin1').decode(
          new Uint8Array(arrayBuffer, 0, Math.min(1024, arrayBuffer.byteLength))
        );
        if (!headerText.includes('%PDF-')) {
          return;
        }
        const customSheet: ColoringSheet = {
          id: `upload-${Date.now()}`,
          packSlug: 'custom-upload',
          title: { en: cleanName || 'Uploaded PDF Coloring Sheet' },
          description: { en: 'Uploaded PDF rendered locally with automatic black-outline detection.' },
          category: 'holidays',
          difficulty: 'medium',
          ageRange: 'All Ages',
          tags: ['pdf', 'upload'],
          views: 1,
          upvotes: 0,
          downvotes: 0,
          weeklyGrowthPct: 0,
          createdAt: new Date().toISOString().split('T')[0],
          thumbnailUrl: '',
          lineArtUrl: '',
          uploadedFile: {
            kind: 'pdf',
            arrayBuffer,
            fileName: file.name,
          },
          pdfUrls: { a4: '#', letter: '#' },
        };
        setActiveSheetModal(customSheet);
      } else {
        const isSvg = file.type === 'image/svg+xml' || lowerName.endsWith('.svg');
        if (isSvg) {
          const rawSvg = await file.text();
          const parser = new DOMParser();
          const svgDoc = parser.parseFromString(rawSvg, 'image/svg+xml');
          const rootEl = svgDoc.documentElement;
          if (!rootEl || rootEl.nodeName.toLowerCase() !== 'svg' || svgDoc.querySelector('parsererror')) {
            return;
          }
          svgDoc.querySelectorAll('script, foreignObject, iframe, object, embed').forEach((el) => el.remove());
          svgDoc.querySelectorAll('*').forEach((el) => {
            for (const attr of Array.from(el.attributes)) {
              const name = attr.name.toLowerCase();
              const val = attr.value.trim().toLowerCase();
              if (
                name.startsWith('on') ||
                ((name === 'href' || name === 'xlink:href') &&
                  (val.startsWith('javascript:') || val.startsWith('vbscript:') || val.startsWith('data:text/html')))
              ) {
                el.removeAttribute(attr.name);
              }
            }
          });
          const sanitizedSvg = new XMLSerializer().serializeToString(svgDoc);
          const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizedSvg)}`;
          const customSheet: ColoringSheet = {
            id: `upload-${Date.now()}`,
            packSlug: 'custom-upload',
            title: { en: cleanName || 'Uploaded Coloring Sheet' },
            description: { en: 'Uploaded line-art image with automatic outline detection.' },
            category: 'holidays',
            difficulty: 'medium',
            ageRange: 'All Ages',
            tags: ['image', 'upload'],
            views: 1,
            upvotes: 0,
            downvotes: 0,
            weeklyGrowthPct: 0,
            createdAt: new Date().toISOString().split('T')[0],
            thumbnailUrl: dataUrl,
            lineArtUrl: dataUrl,
            uploadedFile: {
              kind: 'image',
              dataUrl,
              fileName: file.name,
            },
            pdfUrls: { a4: '#', letter: '#' },
          };
          setActiveSheetModal(customSheet);
        } else {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Failed to read image'));
            reader.readAsDataURL(file);
          });
          if (!/^data:image\/(?:png|jpeg|jpg|webp);base64,/i.test(dataUrl)) {
            return;
          }
          // Show the Auto-Clean Lines preview modal so phone photos & scans can be thresholded before coloring
          setPendingImageUpload({
            fileName: file.name,
            cleanName: cleanName || 'Uploaded Coloring Sheet',
            dataUrl,
          });
        }
      }
    } catch {
      // Ignore malformed/unreadable uploads cleanly
    }
  }, []);

  const handleConfirmUploadedImage = useCallback(
    (finalDataUrl: string, cleaned: boolean) => {
      if (!pendingImageUpload) return;
      const customSheet: ColoringSheet = {
        id: `upload-${Date.now()}`,
        packSlug: 'custom-upload',
        title: { en: pendingImageUpload.cleanName },
        description: {
          en: cleaned
            ? 'Uploaded photo cleaned to crisp black-and-white outlines for Paint Bucket coloring.'
            : 'Uploaded line-art image with automatic outline detection.',
        },
        category: 'holidays',
        difficulty: 'medium',
        ageRange: 'All Ages',
        tags: ['image', 'upload'],
        views: 1,
        upvotes: 0,
        downvotes: 0,
        weeklyGrowthPct: 0,
        createdAt: new Date().toISOString().split('T')[0],
        thumbnailUrl: finalDataUrl,
        lineArtUrl: finalDataUrl,
        uploadedFile: {
          kind: 'image',
          dataUrl: finalDataUrl,
          fileName: pendingImageUpload.fileName,
        },
        pdfUrls: { a4: '#', letter: '#' },
      };
      setPendingImageUpload(null);
      setActiveSheetModal(customSheet);
    },
    [pendingImageUpload]
  );

  const locale = route.locale;
  const t = TRANSLATIONS[locale] || TRANSLATIONS.en;

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Persist paper size & print set
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PAPER, paperSize);
    } catch {
      // Ignore storage write errors
    }
  }, [paperSize]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRINT_SET, JSON.stringify(printSetIds));
    } catch {
      // Ignore storage write errors
    }
  }, [printSetIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PRINT_SET_PERSONALIZATIONS,
        JSON.stringify(printSetPersonalizations)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [printSetPersonalizations]);

  // Persist active locale & normalize bare `/` URL to `/${locale}/` on first load
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOCALE, locale);
    } catch {
      // Ignore storage write errors
    }
    if (window.location.pathname === '/' || window.location.pathname === '') {
      try {
        const suffix = `${window.location.search || ''}${window.location.hash || ''}`;
        window.history.replaceState(null, '', `/${locale}/${suffix}`);
      } catch {
        // Ignore history errors in restricted frames
      }
    }
  }, [locale]);

  // Guarantee immediate top-of-page scroll whenever route view/slug/category changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.view, route.slug, route.category, route.subSlug, route.legalPage]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseUrlPath(window.location.pathname, window.location.search));
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Build live catalog directly from local-first catalog.json + localStorage edits
  const catalog = useMemo(
    () => buildStorefrontCatalog(catalogDoc, locale),
    [catalogDoc, locale]
  );

  // Hydrate live catalog from Cloudflare D1 when bound on production Workers
  useEffect(() => {
    let active = true;
    void fetchLiveCatalogFromD1().then((result) => {
      if (!active || !result) return;
      if (result.source === 'cloudflare-d1') {
        setCatalogDoc(result.catalog);
        saveCatalogDocument(result.catalog);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync live catalog changes across browser tabs if admin edits in another tab
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'colorworld_admin_catalog_v1') {
        setCatalogDoc(loadCatalogDocument());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const navigate = useCallback((path: string) => {
    const safePath = path.startsWith('/') && !path.startsWith('//') ? path : '/';
    window.history.pushState(null, '', safePath);
    const url = new URL(safePath, window.location.origin);
    setRoute(parseUrlPath(url.pathname, url.search));
    window.scrollTo(0, 0);
  }, []);

  const handleChangeLocale = useCallback(
    (nextLocale: Locale) => {
      try {
        localStorage.setItem(STORAGE_LOCALE, nextLocale);
      } catch {
        // Ignore storage write errors
      }
      const currentPath = window.location.pathname;
      const parts = currentPath.split('/').filter(Boolean);
      const rest = parts.length > 0 && isValidLocale(parts[0]) ? parts.slice(1) : parts;
      const nextPath =
        rest[0] === 'tools' && nextLocale === 'en'
          ? `/${rest.join('/')}${window.location.search}`
          : `/${nextLocale}/${rest.join('/')}${window.location.search}`;
      navigate(nextPath);
    },
    [navigate]
  );

  const printSetSet = useMemo(() => new Set(printSetIds), [printSetIds]);

  const printSetSheets = useMemo(() => {
    const sheetMap = new Map(catalog.sheets.map((s) => [s.id, s]));
    return printSetIds
      .map((id) => sheetMap.get(id))
      .filter((s): s is ColoringSheet => Boolean(s));
  }, [catalog.sheets, printSetIds]);

  const togglePrintSet = useCallback((sheet: ColoringSheet) => {
    setPrintSetIds((prev) => {
      if (prev.includes(sheet.id)) {
        setPrintSetPersonalizations((prevMap) => {
          if (!prevMap[sheet.id]) return prevMap;
          const nextMap = { ...prevMap };
          delete nextMap[sheet.id];
          return nextMap;
        });
        return prev.filter((id) => id !== sheet.id);
      }
      return [...prev, sheet.id];
    });
  }, []);

  const savePersonalizedToPrintSet = useCallback(
    (sheet: ColoringSheet, personalization: SheetPersonalization) => {
      setPrintSetIds((prev) => (prev.includes(sheet.id) ? prev : [...prev, sheet.id]));
      setPrintSetPersonalizations((prevMap) => {
        const hasText =
          personalization.topTitle.trim().length > 0 ||
          personalization.bottomLine.trim().length > 0;
        if (!hasText) {
          if (!prevMap[sheet.id]) return prevMap;
          const nextMap = { ...prevMap };
          delete nextMap[sheet.id];
          return nextMap;
        }
        return {
          ...prevMap,
          [sheet.id]: {
            topTitle: personalization.topTitle,
            bottomLine: personalization.bottomLine,
            letterStyle: personalization.letterStyle,
          },
        };
      });
    },
    []
  );

  const removeFromPrintSet = useCallback((id: string) => {
    setPrintSetIds((prev) => prev.filter((item) => item !== id));
    setPrintSetPersonalizations((prevMap) => {
      if (!prevMap[id]) return prevMap;
      const nextMap = { ...prevMap };
      delete nextMap[id];
      return nextMap;
    });
  }, []);

  const clearPrintSet = useCallback(() => {
    setPrintSetIds([]);
    setPrintSetPersonalizations({});
  }, []);

  const addPackToPrintSet = useCallback((sheets: ColoringSheet[]) => {
    setPrintSetIds((prev) => {
      const next = new Set(prev);
      sheets.forEach((s) => next.add(s.id));
      return Array.from(next);
    });
    setPrintTrayOpen(true);
  }, []);

  const addSheetsToPrintSet = useCallback((sheets: ColoringSheet[]) => {
    setPrintSetIds((prev) => {
      const next = new Set(prev);
      sheets.forEach((s) => next.add(s.id));
      return Array.from(next);
    });
  }, []);

  const createBlankDrawingSheet = useCallback((): ColoringSheet => {
    const stamp = Date.now();
    return {
      id: `blank-canvas-${stamp}`,
      packSlug: 'blank-canvas',
      title: { en: 'Blank Drawing Canvas' },
      description: {
        en: 'Clean white drawing canvas ready for freehand art, shapes, tracing, and export.',
      },
      category: 'worksheets',
      difficulty: 'easy',
      ageRange: 'All Ages',
      tags: ['blank', 'drawing', 'canvas'],
      views: 0,
      upvotes: 0,
      downvotes: 0,
      weeklyGrowthPct: 0,
      createdAt: new Date(stamp).toISOString(),
      thumbnailUrl: '',
      lineArtUrl: '',
      isBlankCanvas: true,
      pdfUrls: { a4: '', letter: '' },
    };
  }, []);

  const openColorOnline = useCallback((sheet: ColoringSheet) => {
    setActiveSheetModal(sheet);
  }, []);

  const openBlankCanvas = useCallback(() => {
    setActiveSheetModal(createBlankDrawingSheet());
  }, [createBlankDrawingSheet]);

  const openSheetPage = useCallback(
    (sheet: ColoringSheet) => {
      navigate(`/${locale}/page/${sheet.id}`);
    },
    [navigate, locale]
  );

  const activePack = useMemo(() => {
    if (route.view !== 'pack' || !route.slug) return null;
    return catalog.packs.find((p) => p.slug === route.slug) || null;
  }, [catalog.packs, route]);

  const activeSheet = useMemo(() => {
    if (route.view !== 'sheet' || !route.slug) return null;
    return catalog.sheets.find((s) => s.id === route.slug) || null;
  }, [catalog.sheets, route]);

  // Categories with > 0 coloring pages (empty categories stay hidden on storefront)
  const populatedCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of catalog.sheets) {
      counts.set(s.category, (counts.get(s.category) || 0) + 1);
    }
    const seen = new Set<string>();
    const list: { id: string; label: string; count: number }[] = [];
    for (const c of catalogDoc.categories) {
      const count = counts.get(c.id) || 0;
      if (count > 0) {
        seen.add(c.id);
        list.push({
          id: c.id,
          label: normalizeThemeLabel(
            (t.categories as Record<string, string>)[c.id] || c.label
          ),
          count,
        });
      }
    }
    // Include any dynamically populated category from D1/sheets even if absent from static config
    for (const [catId, count] of counts.entries()) {
      if (!seen.has(catId) && count > 0) {
        const fallbackLabel = catId
          .split('-')
          .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
          .join(' ');
        list.push({
          id: catId,
          label: normalizeThemeLabel(
            (t.categories as Record<string, string>)[catId] || fallbackLabel
          ),
          count,
        });
      }
    }
    return list;
  }, [catalogDoc.categories, catalog.sheets, t.categories]);

  const sheetSubcategoryById = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of catalogDoc.sheets) {
      if (s.subcategory) map.set(s.slug, s.subcategory);
    }
    return map;
  }, [catalogDoc.sheets]);

  const activeSheetCategoryLabel = useMemo(() => {
    if (!activeSheet) return '';
    const adminCat = catalogDoc.categories.find((c) => c.id === activeSheet.category);
    return normalizeThemeLabel(
      (t.categories as Record<string, string>)[activeSheet.category] ||
        adminCat?.label ||
        activeSheet.category
    );
  }, [activeSheet, catalogDoc.categories, t.categories]);

  const activeSheetSubcategory = useMemo(() => {
    if (!activeSheet) return '';
    return sheetSubcategoryById.get(activeSheet.id) || '';
  }, [activeSheet, sheetSubcategoryById]);

  // 8 Related Coloring Pages prioritized by same sub-category -> same category -> catalog
  const relatedSheetsForActiveSheet = useMemo(() => {
    if (!activeSheet) return [];
    const others = catalog.sheets.filter((s) => s.id !== activeSheet.id);
    const sameSub = activeSheetSubcategory
      ? others.filter((s) => sheetSubcategoryById.get(s.id) === activeSheetSubcategory)
      : [];
    const sameSubIds = new Set(sameSub.map((s) => s.id));
    const sameCat = others.filter(
      (s) => s.category === activeSheet.category && !sameSubIds.has(s.id)
    );
    const sameCatIds = new Set([...sameSubIds, ...sameCat.map((s) => s.id)]);
    const fallback = others.filter((s) => !sameCatIds.has(s.id));
    return [...sameSub, ...sameCat, ...fallback].slice(0, 8);
  }, [activeSheet, activeSheetSubcategory, catalog.sheets, sheetSubcategoryById]);

  // Filtered collections for Category / Search views
  const filteredCategoryPacks = useMemo(() => {
    if (route.view === 'category' && route.category) {
      return catalog.packs.filter((p) => p.category === route.category);
    }
    if (route.view === 'search' && route.query) {
      const q = route.query.toLowerCase();
      return catalog.packs.filter((p) =>
        `${getText(p.title, locale)} ${p.title.en} ${p.tags.join(' ')} ${p.category}`
          .toLowerCase()
          .includes(q)
      );
    }
    return [];
  }, [catalog.packs, route, locale]);

  const filteredCategorySheets = useMemo(() => {
    if (route.view === 'category' && route.category) {
      return catalog.sheets.filter((s) => s.category === route.category);
    }
    if (route.view === 'search' && route.query) {
      const q = route.query.toLowerCase();
      return catalog.sheets.filter((s) =>
        `${getText(s.title, locale)} ${s.title.en} ${s.tags.join(' ')} ${s.category}`
          .toLowerCase()
          .includes(q)
      );
    }
    return [];
  }, [catalog.sheets, route, locale]);

  // Only show sub-categories that currently have > 0 sheets in this category
  const populatedSubcategories = useMemo(() => {
    if (route.view !== 'category') return [];
    const counts = new Map<string, number>();
    for (const sheet of filteredCategorySheets) {
      const sub = sheetSubcategoryById.get(sheet.id);
      if (sub) counts.set(sub, (counts.get(sub) || 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count > 0)
      .map(([name, count]) => ({ name, slug: slugify(name), count }));
  }, [route.view, filteredCategorySheets, sheetSubcategoryById]);

  const activeSubcategoryName = useMemo(() => {
    if (route.view !== 'category') return null;
    if (route.subSlug) {
      const bySlug = populatedSubcategories.find(
        (sub) => sub.slug === route.subSlug || sub.slug === slugify(route.subSlug || '')
      );
      if (bySlug) return bySlug.name;
    }
    if (route.sub) {
      const byExact = populatedSubcategories.find(
        (sub) =>
          sub.name.toLowerCase() === route.sub!.toLowerCase() ||
          sub.slug === slugify(route.sub!)
      );
      if (byExact) return byExact.name;
    }
    return null;
  }, [route.view, route.subSlug, route.sub, populatedSubcategories]);

  const activeCategoryLabel = useMemo(() => {
    if (!route.category) return '';
    const adminCat = catalogDoc.categories.find((c) => c.id === route.category);
    return normalizeThemeLabel(
      (t.categories as Record<string, string>)[route.category] ||
        adminCat?.label ||
        route.category
    );
  }, [route.category, catalogDoc.categories, t.categories]);

  const activeSubcategorySheetCount = useMemo(() => {
    if (!activeSubcategoryName) return filteredCategorySheets.length;
    return filteredCategorySheets.filter(
      (s) => sheetSubcategoryById.get(s.id) === activeSubcategoryName
    ).length;
  }, [activeSubcategoryName, filteredCategorySheets, sheetSubcategoryById]);

  const activeCategorySeo = useMemo(() => {
    if (route.view !== 'category' || !route.category) return null;
    return getCategorySeoContent(
      route.category,
      activeCategoryLabel,
      activeSubcategorySheetCount,
      activeSubcategoryName || undefined
    );
  }, [
    route.view,
    route.category,
    activeCategoryLabel,
    activeSubcategorySheetCount,
    activeSubcategoryName,
  ]);

  const activeGuide = useMemo(() => {
    if (route.view !== 'guide' || !route.slug) return null;
    return guidesDoc.guides.find((g) => g.slug === route.slug) || null;
  }, [route.view, route.slug, guidesDoc.guides]);

  // Single source of truth: Homepage "Most Popular" (#1–#4) matches `/top` (#1–#4) exactly,
  // while "New Coloring Pages" showcases fresh illustrated coloring sheets without duplicating Top #1–#4.
  const homePopularSheets = useMemo(() => catalog.topSheets.slice(0, 4), [catalog.topSheets]);
  const homeNewSheets = useMemo(() => {
    const popularIds = new Set(homePopularSheets.map((s) => s.id));
    const distinctNew = catalog.newSheets.filter((s) => !popularIds.has(s.id));
    if (distinctNew.length >= 8) return distinctNew.slice(0, 8);
    const remainder = catalog.newSheets.filter(
      (s) => !distinctNew.some((d) => d.id === s.id)
    );
    return [...distinctNew, ...remainder].slice(0, 8);
  }, [catalog.newSheets, homePopularSheets]);
  const homeWorksheetSheets = useMemo(
    () => catalog.worksheetSheets.slice(0, 4),
    [catalog.worksheetSheets]
  );

  // Dynamic SEO, Open Graph & Twitter Card metadata per page & locale
  const seoMeta = useMemo(() => {
    const origin = window.location.origin;

    if (route.view === 'admin') {
      return {
        title: 'Admin Catalog Manager | Clorzilla',
        description: 'Manage Clorzilla coloring pages, categories, and Cloudflare R2 assets.',
        path: '/admin',
        ogType: 'website' as const,
        robots: 'noindex, nofollow',
        imageAlt: 'Clorzilla printable coloring pages catalog',
        alternates: [],
      };
    }

    if (route.view === 'legal' && route.legalPage) {
      const meta = LEGAL_SEO_META[route.legalPage];
      return {
        title: meta.title,
        description: meta.description,
        path: `/${route.legalPage}`,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        imageAlt: 'Clorzilla – Free Printable Coloring Pages',
        alternates: [],
      };
    }

    if (route.view === 'sheet' && activeSheet) {
      const sheetTitle = getText(activeSheet.title, locale);
      const rawDesc = getText(activeSheet.description, locale);
      const seoDesc = `${rawDesc} Download as a free 300 DPI US Letter & A4 PDF, print directly, or color online on Clorzilla.`.slice(
        0,
        158
      );
      const resolvedImg = resolveSocialImageUrl(
        activeSheet.thumbnailUrl || activeSheet.lineArtUrl,
        origin
      );
      const breadcrumbItems: Array<{
        '@type': string;
        position: number;
        name: string;
        item: string;
      }> = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/${locale}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: activeSheetCategoryLabel,
          item: `${origin}/${locale}/category/${activeSheet.category}`,
        },
      ];
      if (activeSheetSubcategory) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 3,
          name: activeSheetSubcategory,
          item: `${origin}/${locale}/category/${activeSheet.category}/${slugify(
            activeSheetSubcategory
          )}`,
        });
      }
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: breadcrumbItems.length + 1,
        name: sheetTitle,
        item: `${origin}/page/${activeSheet.id}`,
      });

      return {
        title: `${sheetTitle} – Free Printable PDF Coloring Page | Clorzilla`,
        description: seoDesc,
        path: `/page/${activeSheet.id}`,
        ogType: 'article' as const,
        robots: 'index, follow, max-image-preview:large',
        image: resolvedImg.url,
        imageAlt: `${sheetTitle} – Free Printable Coloring Page`,
        alternates: [],
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CreativeWork',
              name: sheetTitle,
              description: seoDesc,
              inLanguage: locale,
              isAccessibleForFree: true,
              encodingFormat: 'application/pdf',
              image: resolvedImg.url,
              thumbnailUrl: resolvedImg.url,
              url: `${origin}/page/${activeSheet.id}`,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: breadcrumbItems,
            },
          ],
        },
      };
    }

    if (route.view === 'pack' && activePack) {
      const packName = getText(activePack.title, locale);
      const title = `${packName} – Free Printable PDF | Clorzilla`;
      const desc = getText(activePack.seoIntro, locale).slice(0, 158);
      const leadRaster = activePack.sheets.find(
        (s) => !resolveSocialImageUrl(s.thumbnailUrl || s.lineArtUrl, origin).isDefaultCover
      );
      const resolvedImg = resolveSocialImageUrl(
        leadRaster?.thumbnailUrl || leadRaster?.lineArtUrl,
        origin
      );
      return {
        title,
        description: desc,
        path: `/${locale}/coloring-pages/${activePack.slug}`,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        image: resolvedImg.url,
        imageAlt: `${packName} – Clorzilla Printable Coloring Pack`,
        alternates: buildLocaleAlternates(`coloring-pages/${activePack.slug}`, origin),
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: packName,
          description: desc,
          inLanguage: locale,
          numberOfItems: activePack.sheets.length,
          url: `${origin}/${locale}/coloring-pages/${activePack.slug}`,
        },
      };
    }

    if (route.view === 'category' && route.category && activeCategorySeo) {
      const categoryPath = `/${locale}/category/${route.category}`;
      const restPath = activeSubcategoryName
        ? `category/${route.category}/${slugify(activeSubcategoryName)}`
        : `category/${route.category}`;
      const canonicalPath = `/${locale}/${restPath}`;

      const leadRaster = filteredCategorySheets.find(
        (s) => !resolveSocialImageUrl(s.thumbnailUrl || s.lineArtUrl, origin).isDefaultCover
      );
      const resolvedImg = resolveSocialImageUrl(
        leadRaster?.thumbnailUrl || leadRaster?.lineArtUrl,
        origin
      );

      const breadcrumbItems: Array<{
        '@type': string;
        position: number;
        name: string;
        item: string;
      }> = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/${locale}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Coloring Pages',
          item: `${origin}/${locale}/`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: activeCategoryLabel,
          item: `${origin}${categoryPath}`,
        },
      ];

      if (activeSubcategoryName) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 4,
          name: activeSubcategoryName,
          item: `${origin}${canonicalPath}`,
        });
      }

      return {
        title: activeCategorySeo.metaTitle,
        description: activeCategorySeo.metaDescription,
        path: canonicalPath,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        image: resolvedImg.url,
        imageAlt: activeSubcategoryName
          ? `Free Printable ${activeSubcategoryName} (${activeCategoryLabel}) Coloring Pages`
          : `Free Printable ${activeCategoryLabel} Coloring Pages`,
        alternates: buildLocaleAlternates(restPath, origin),
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: activeSubcategoryName
                ? `Free Printable ${activeSubcategoryName} (${activeCategoryLabel}) Coloring Pages`
                : `Free Printable ${activeCategoryLabel} Coloring Pages`,
              description: activeCategorySeo.metaDescription,
              inLanguage: locale,
              numberOfItems: activeSubcategorySheetCount,
              url: `${origin}${canonicalPath}`,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: breadcrumbItems,
            },
            {
              '@type': 'FAQPage',
              mainEntity: activeCategorySeo.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: f.a,
                },
              })),
            },
          ],
        },
      };
    }

    if (route.view === 'top') {
      return {
        title: 'Top Printable Coloring Pages – Most Popular 300 DPI PDFs | Clorzilla',
        description:
          'Browse the most popular free printable coloring pages for kids and adults in crisp 300 DPI US Letter and A4 PDF formats.',
        path: `/${locale}/top`,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        imageAlt: 'Most popular free printable coloring pages on Clorzilla',
        alternates: buildLocaleAlternates('top', origin),
      };
    }

    if (route.view === 'trending') {
      return {
        title: 'Trending Coloring Pages This Week – Free Printable PDFs | Clorzilla',
        description:
          'Discover trending printable coloring packs and seasonal activity sheets ready to print in 300 DPI or color online for free.',
        path: `/${locale}/trending`,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        imageAlt: 'Trending free printable coloring packs on Clorzilla',
        alternates: buildLocaleAlternates('trending', origin),
      };
    }

    if (route.view === 'search') {
      return {
        title: route.query
          ? `Search "${route.query}" Coloring Pages | Clorzilla`
          : 'Search Free Coloring Pages | Clorzilla',
        description:
          'Search free printable 300 DPI coloring sheets, worksheets, and seasonal packs on Clorzilla.',
        path: `/${locale}/search${route.query ? `?q=${encodeURIComponent(route.query)}` : ''}`,
        ogType: 'website' as const,
        robots: 'noindex, follow',
        imageAlt: 'Search free printable coloring pages on Clorzilla',
        alternates: [],
      };
    }

    if (route.view === 'tools-index') {
      const pack = getToolsIndexLocalePack(locale);
      const tracingPack = getTracingLocalePack(locale);
      const indexPath = getToolsIndexPath(locale);
      return {
        title: pack.seo.title,
        description: pack.seo.description,
        path: indexPath,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        imageAlt: pack.seo.imageAlt,
        alternates: [
          ...SUPPORTED_LOCALES.map((l) => ({
            hreflang: l.code,
            href: `${origin}${getToolsIndexPath(l.code)}`,
          })),
          {
            hreflang: 'x-default',
            href: `${origin}${getToolsIndexPath('en')}`,
          },
        ],
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: pack.heading,
              description: pack.seo.description,
              inLanguage: locale,
              url: `${origin}${indexPath}`,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: tracingPack.ui.home, item: `${origin}/${locale}/` },
                { '@type': 'ListItem', position: 2, name: tracingPack.ui.tools, item: `${origin}${indexPath}` },
              ],
            },
          ],
        },
      };
    }

    if (route.view === 'tool-letter-tracing') {
      const pack = getTracingLocalePack(locale);
      const toolPath = getLetterTracingPath(locale);
      const alternates = [
        ...SUPPORTED_LOCALES.map((l) => ({
          hreflang: l.code,
          href: `${origin}${getLetterTracingPath(l.code)}`,
        })),
        {
          hreflang: 'x-default',
          href: `${origin}${getLetterTracingPath('en')}`,
        },
      ];
      return {
        title: pack.seo.title,
        description: pack.seo.description,
        path: toolPath,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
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
              url: `${origin}${toolPath}`,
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
                { '@type': 'ListItem', position: 1, name: pack.ui.home, item: `${origin}/${locale}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: pack.ui.pageTitle,
                  item: `${origin}${toolPath}`,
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

    if (route.view === 'tool-maze') {
      const pack = getMazeLocalePack(locale);
      const mazePath = getMazeToolPath(locale);
      const alternates = [
        ...SUPPORTED_LOCALES.map((l) => ({
          hreflang: l.code,
          href: `${origin}${getMazeToolPath(l.code)}`,
        })),
        {
          hreflang: 'x-default',
          href: `${origin}${getMazeToolPath('en')}`,
        },
      ];
      return {
        title: pack.seo.title,
        description: pack.seo.description,
        path: mazePath,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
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
              url: `${origin}${mazePath}`,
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
                  item: `${origin}/${locale}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: pack.ui.breadcrumbCurrent,
                  item: `${origin}${mazePath}`,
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

    if (route.view === 'tool-math') {
      const pack = getMathLocalePack(locale);
      const mathPath = getMathToolPath(locale);
      const alternates = [
        ...SUPPORTED_LOCALES.map((l) => ({
          hreflang: l.code,
          href: `${origin}${getMathToolPath(l.code)}`,
        })),
        {
          hreflang: 'x-default',
          href: `${origin}${getMathToolPath('en')}`,
        },
      ];
      return {
        title: pack.seo.title,
        description: pack.seo.description,
        path: mathPath,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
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
              url: `${origin}${mathPath}`,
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
                  item: `${origin}/${locale}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: pack.ui.breadcrumbCurrent,
                  item: `${origin}${mathPath}`,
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

    if (route.view === 'tool-lined-paper') {
      const pack = getLinedPaperLocalePack(locale);
      const linedPath = getLinedPaperToolPath(locale);
      const alternates = [
        ...SUPPORTED_LOCALES.map((l) => ({
          hreflang: l.code,
          href: `${origin}${getLinedPaperToolPath(l.code)}`,
        })),
        {
          hreflang: 'x-default',
          href: `${origin}${getLinedPaperToolPath('en')}`,
        },
      ];
      return {
        title: pack.seo.title,
        description: pack.seo.description,
        path: linedPath,
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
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
              url: `${origin}${linedPath}`,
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
                  item: `${origin}/${locale}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: pack.ui.breadcrumbCurrent,
                  item: `${origin}${linedPath}`,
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

    if (route.view === 'guides') {
      return {
        title: 'Coloring Guides, Printing Tips & Kids Activity Ideas | Clorzilla',
        description:
          'Read original guides on A4 vs US Letter printing, coloring benefits for kids, crayon and marker blending techniques, and seasonal printable crafts.',
        path: '/guides',
        ogType: 'website' as const,
        robots: 'index, follow, max-image-preview:large',
        imageAlt: 'Clorzilla Coloring & Printable Guides',
        alternates: [],
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: 'Clorzilla Coloring & Printing Guides',
              description:
                'Original guides for parents, teachers, and young artists on printing, coloring techniques, and classroom worksheets.',
              url: `${origin}/guides`,
              numberOfItems: guidesDoc.guides.filter((g) => g.status === 'Published').length,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/${locale}/` },
                { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/guides` },
              ],
            },
          ],
        },
      };
    }

    if (route.view === 'guide' && activeGuide) {
      const guidePath = `/guides/${activeGuide.slug}`;
      const ogImage = activeGuide.featuredImage.startsWith('http')
        ? activeGuide.featuredImage
        : undefined;
      const graphNodes: Record<string, unknown>[] = [
        {
          '@type': 'Article',
          headline: activeGuide.title,
          description: activeGuide.seo.metaDescription || activeGuide.excerpt,
          author: { '@type': 'Organization', name: activeGuide.author },
          publisher: {
            '@type': 'Organization',
            name: 'Clorzilla',
            url: origin,
          },
          datePublished: activeGuide.publishedAt,
          dateModified: activeGuide.updatedAt,
          articleSection: activeGuide.category,
          inLanguage: locale,
          mainEntityOfPage: `${origin}${guidePath}`,
          image: ogImage || `${origin}/og-cover.jpg`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/${locale}/` },
            { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/guides` },
            {
              '@type': 'ListItem',
              position: 3,
              name: activeGuide.category,
              item: `${origin}/guides?category=${encodeURIComponent(activeGuide.category)}`,
            },
            { '@type': 'ListItem', position: 4, name: activeGuide.title, item: `${origin}${guidePath}` },
          ],
        },
      ];

      if (activeGuide.faqs && activeGuide.faqs.length > 0) {
        graphNodes.push({
          '@type': 'FAQPage',
          mainEntity: activeGuide.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        });
      }

      return {
        title: activeGuide.seo.metaTitle || `${activeGuide.title} | Clorzilla`,
        description: activeGuide.seo.metaDescription || activeGuide.excerpt,
        path: guidePath,
        ogType: 'article' as const,
        robots:
          activeGuide.status === 'Published'
            ? 'index, follow, max-image-preview:large'
            : 'noindex, nofollow',
        image:
          ogImage ||
          resolveGuideFeaturedImage(
            activeGuide.featuredImage,
            activeGuide.title,
            activeGuide.category,
            activeGuide.excerpt
          ),
        imageAlt: activeGuide.featuredImageAlt || activeGuide.title,
        alternates: [],
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': graphNodes,
        },
      };
    }

    return {
      title: 'Clorzilla – Free Printable Coloring Pages & Color Online',
      description: t.hero.subtitle,
      path: `/${locale}/`,
      ogType: 'website' as const,
      robots: 'index, follow, max-image-preview:large',
      imageAlt: 'Clorzilla free printable coloring pages with colored pencils and crayons',
      alternates: buildLocaleAlternates('', origin),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Clorzilla',
        url: `${origin}/${locale}/`,
        inLanguage: locale,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${origin}/${locale}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    };
  }, [
    route,
    guidesDoc.guides,
    activeGuide,
    activeSheet,
    activeSheetCategoryLabel,
    activeSheetSubcategory,
    activePack,
    activeCategorySeo,
    activeCategoryLabel,
    activeSubcategoryName,
    activeSubcategorySheetCount,
    filteredCategorySheets,
    locale,
    t,
  ]);

  useSeo({
    ...seoMeta,
    locale,
  });

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (!q) return;
    navigate(`/${locale}/search?q=${encodeURIComponent(q)}`);
  };

  const handleSelectHolidayTarget = useCallback(
    (slug: string) => {
      if (catalog.packs.some((p) => p.slug === slug)) {
        navigate(`/${locale}/coloring-pages/${slug}`);
        return;
      }
      if (populatedCategories.some((c) => c.id === slug)) {
        navigate(`/${locale}/category/${slug}`);
        return;
      }
      if (populatedCategories.some((c) => c.id === 'holidays')) {
        navigate(`/${locale}/category/holidays`);
        return;
      }
      navigate(`/${locale}/search?q=${encodeURIComponent(slug.replace(/-/g, ' '))}`);
    },
    [catalog.packs, populatedCategories, locale, navigate]
  );

  const activeRouteKey =
    route.view === 'category'
      ? `category:${route.category}`
      : route.view;

  if (route.view === 'admin') {
    return (
      <>
        <OfflineIndicator />
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0B1320] flex items-center justify-center text-sm font-bold text-[#64748B]">
              Loading Admin Catalog Manager...
            </div>
          }
        >
          <AdminDashboard
            initialTab={route.adminTab || 'pages'}
            catalogDoc={catalogDoc}
            guidesDoc={guidesDoc}
            storefrontSheets={catalog.sheets}
            onUpdateCatalog={handleUpdateCatalogDoc}
            onResetToLive={handleResetCatalogDoc}
            onUpdateGuidesDoc={handleUpdateGuidesDoc}
            onResetGuidesDoc={handleResetGuidesDoc}
            onOpenLiveGuide={(slug) => navigate(`/${locale}/guides/${slug}`)}
            onSwitchAdminRoute={(tab) => {
              const target = tab === 'guides' ? '/admin/guides' : '/admin';
              if (window.location.pathname !== target) {
                window.history.replaceState(null, '', target);
              }
            }}
            onExitToStorefront={() => navigate(`/${locale}/`)}
            onPreviewSheet={openColorOnline}
          />
        </Suspense>
        {activeSheetModal && (
          <LazyChunkErrorBoundary
            label="Color Online Studio"
            onClose={() => setActiveSheetModal(null)}
          >
            <Suspense
              fallback={
                <div className="fixed inset-0 z-50 bg-[#0F1E36]/80 backdrop-blur-xs flex items-center justify-center">
                  <div className="rounded-2xl bg-white dark:bg-slate-900 px-6 py-4 shadow-xl border border-[#E2E8F0] dark:border-slate-700 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                    Opening Color Online Studio...
                  </div>
                </div>
              }
            >
              <ColorOnlineModal
                sheet={activeSheetModal}
                availableSheets={catalog.sheets}
                locale={locale}
                t={t}
                paperSize={paperSize}
                onClose={() => setActiveSheetModal(null)}
                onUploadFile={handleUploadCustomFile}
                onNewBlankPage={openBlankCanvas}
                onSelectSheet={openColorOnline}
              />
            </Suspense>
          </LazyChunkErrorBoundary>
        )}
        {pendingImageUpload && (
          <UploadLineCleanModal
            open={true}
            fileName={pendingImageUpload.fileName}
            imageDataUrl={pendingImageUpload.dataUrl}
            onCancel={() => setPendingImageUpload(null)}
            onConfirm={handleConfirmUploadedImage}
          />
        )}
      </>
    );
  }

  const isHomeView = route.view === 'home' || (route.view === 'pack' && !activePack);
  const isSheetDetailView = route.view === 'sheet' && Boolean(activeSheet);
  const isStickyToolView =
    route.view === 'tool-letter-tracing' ||
    route.view === 'tool-maze' ||
    route.view === 'tool-math' ||
    route.view === 'tool-lined-paper';

  const rootBottomPadding = isSheetDetailView
    ? printSetSheets.length > 0
      ? 'pb-56 md:pb-28'
      : 'pb-36 md:pb-0'
    : isStickyToolView
      ? printSetSheets.length > 0
        ? 'pb-24 md:pb-32'
        : 'pb-24 md:pb-8'
      : printSetSheets.length > 0
        ? 'pb-24 sm:pb-28'
        : '';

  return (
    <div
      className={`min-h-screen w-full max-w-full min-w-0 overflow-x-clip flex flex-col bg-[#FAF8F5] dark:bg-[#0B1320] text-[#1E293B] dark:text-slate-100 ${rootBottomPadding}`}
    >
      <Header
        locale={locale}
        t={t}
        paperSize={paperSize}
        theme={theme}
        packs={catalog.packs}
        sheets={catalog.sheets}
        adminCategories={catalogDoc.categories}
        holidayTicker={catalogDoc.holidayTicker}
        isHomePage={isHomeView}
        activeRoute={activeRouteKey}
        onNavigate={navigate}
        onChangeLocale={handleChangeLocale}
        onChangePaperSize={setPaperSize}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenColorOnline={openColorOnline}
      />

      {/* Non-overlapping Offline Connectivity Notice (strictly gated to navigator.onLine === false) */}
      <OfflineIndicator t={t} />

      {/* VIEW 0: LEGAL & TRUST PAGES (/privacy-policy, /terms-of-use, /dmca, /about, /contact) */}
      {route.view === 'legal' && route.legalPage && (
        <LegalPageView
          page={route.legalPage}
          locale={locale}
          onNavigate={navigate}
          onOpenCookieSettings={() => setCookieBannerVisible(true)}
        />
      )}

      {/* VIEW 0.14: TOOLS DIRECTORY INDEX (/tools & /:locale/tools) */}
      {route.view === 'tools-index' && (
        <ToolsIndexView locale={locale} onNavigate={navigate} />
      )}

      {/* VIEW 0.15: INTERACTIVE LETTER TRACING WORKSHEET GENERATOR (/tools/letter-tracing-generator) */}
      {route.view === 'tool-letter-tracing' && (
        <LetterTracingGeneratorView
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetCount={printSetSheets.length}
          onOpenPrintSet={() => setPrintTrayOpen(true)}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
        />
      )}

      {/* VIEW 0.16: INTERACTIVE PRINTABLE MAZE GENERATOR (/tools/maze-generator) */}
      {route.view === 'tool-maze' && (
        <MazeGeneratorView
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetCount={printSetSheets.length}
          onOpenPrintSet={() => setPrintTrayOpen(true)}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
        />
      )}

      {/* VIEW 0.17: INTERACTIVE MATH WORKSHEET GENERATOR (/tools/math-worksheet-generator) */}
      {route.view === 'tool-math' && (
        <MathWorksheetGeneratorView
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetCount={printSetSheets.length}
          onOpenPrintSet={() => setPrintTrayOpen(true)}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
        />
      )}

      {/* VIEW 0.18: FREE PRINTABLE LINED PAPER GENERATOR (/tools/lined-paper-generator) */}
      {route.view === 'tool-lined-paper' && (
        <LinedPaperGeneratorView
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetCount={printSetSheets.length}
          onOpenPrintSet={() => setPrintTrayOpen(true)}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
        />
      )}

      {/* VIEW 0.2: GUIDES LISTING HUB (/:locale/guides) */}
      {route.view === 'guides' && (
        <GuidesListingView
          guides={guidesDoc.guides}
          initialCategory={route.guideCategory}
          onOpenGuide={(slug) => navigate(`/${locale}/guides/${slug}`)}
          onBackHome={() => navigate(`/${locale}/`)}
        />
      )}

      {/* VIEW 0.25: EDITORIAL COLORING & PRINTING GUIDE ARTICLE (/:locale/guides/:slug) */}
      {route.view === 'guide' && activeGuide && (
        <GuideArticleView
          guide={activeGuide}
          allGuides={guidesDoc.guides}
          sheets={catalog.sheets}
          locale={locale}
          paperSize={paperSize}
          onNavigate={navigate}
          onOpenGuidesList={(cat) =>
            navigate(
              cat
                ? `/${locale}/guides?category=${encodeURIComponent(cat)}`
                : `/${locale}/guides`
            )
          }
          onOpenGuide={(slug) => navigate(`/${locale}/guides/${slug}`)}
          onOpenSheet={openSheetPage}
          onColorOnline={openColorOnline}
        />
      )}

      {route.view === 'guide' && !activeGuide && (
        <main className="flex-1 max-w-[720px] w-full mx-auto px-4 sm:px-6 py-16 text-center">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-8 sm:p-10 paper-card-shadow">
            <h1 className="text-2xl font-extrabold text-[#0F1E36] dark:text-white">
              Guide Not Found
            </h1>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
              We couldn&apos;t find a guide at that URL. Browse all Clorzilla coloring and home
              printing guides below.
            </p>
            <button
              type="button"
              onClick={() => navigate(`/${locale}/guides`)}
              className="mt-5 h-10 px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-sm font-extrabold cursor-pointer"
            >
              Browse All Guides
            </button>
          </div>
        </main>
      )}

      {/* VIEW 0.5: INDIVIDUAL COLORING SHEET PAGE (/page/:slug) */}
      {route.view === 'sheet' && activeSheet && (
        <SheetDetailView
          sheet={activeSheet}
          categoryLabel={activeSheetCategoryLabel}
          subcategory={activeSheetSubcategory}
          relatedSheets={relatedSheetsForActiveSheet}
          locale={locale}
          t={t}
          paperSize={paperSize}
          inPrintSet={printSetSet.has(activeSheet.id)}
          printSetIds={printSetSet}
          savedPersonalization={printSetPersonalizations[activeSheet.id]}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
          onOpenSheet={openSheetPage}
          onTogglePrintSet={togglePrintSet}
          onSavePersonalizedToPrintSet={savePersonalizedToPrintSet}
          onColorOnline={openColorOnline}
        />
      )}

      {route.view === 'sheet' && !activeSheet && (
        <main className="flex-1 max-w-[720px] w-full mx-auto px-4 sm:px-6 py-16 text-center">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-8 sm:p-10 paper-card-shadow">
            <h1 className="text-2xl font-extrabold text-[#0F1E36] dark:text-white">
              Coloring Page Not Found
            </h1>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
              We couldn&apos;t find a coloring sheet at that URL. Explore all free 300 DPI printable coloring pages below.
            </p>
            <button
              type="button"
              onClick={() => navigate(`/${locale}/`)}
              className="mt-5 h-10 px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-sm font-extrabold cursor-pointer"
            >
              Browse All Coloring Pages
            </button>
          </div>
        </main>
      )}

      {/* VIEW 1: PACK DETAIL PAGE (/:locale/coloring-pages/:slug) */}
      {route.view === 'pack' && activePack && (
        <PackDetailView
          pack={activePack}
          relatedPacks={catalog.packs.filter((p) => p.slug !== activePack.slug).slice(0, 4)}
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetIds={printSetSet}
          onChangePaperSize={setPaperSize}
          onBackHome={() => navigate(`/${locale}/`)}
          onOpenPack={(slug) => navigate(`/${locale}/coloring-pages/${slug}`)}
          onOpenSheet={openSheetPage}
          onTogglePrintSet={togglePrintSet}
          onAddPackToPrintSet={addPackToPrintSet}
          onColorOnline={openColorOnline}
        />
      )}

      {/* VIEW 2: MOST POPULAR PAGE (Paginated 24/page + Editorial Guide & FAQ) */}
      {route.view === 'top' && (
        <TopPagesView
          topSheets={catalog.topSheets}
          categoryLabels={Object.fromEntries([
            ...catalogDoc.categories.map((c) => [c.id, normalizeThemeLabel(c.label)]),
            ...Object.entries(t.categories as Record<string, string>).map(([k, v]) => [
              k,
              normalizeThemeLabel(v),
            ]),
          ])}
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetIds={printSetSet}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
          onOpenSheet={openSheetPage}
          onTogglePrintSet={togglePrintSet}
          onColorOnline={openColorOnline}
        />
      )}

      {/* VIEW 3: TRENDING PAGE (Paginated + Editorial Guide & FAQ) */}
      {route.view === 'trending' && (
        <TrendingPagesView
          trendingPacks={catalog.trendingPacks}
          locale={locale}
          t={t}
          onNavigate={navigate}
        />
      )}

      {/* VIEW 4A: CATEGORY & SUB-CATEGORY PAGES (/category/:slug & /category/:slug/:subSlug) */}
      {route.view === 'category' && route.category && activeCategorySeo && (
        <CategoryPageView
          categoryId={route.category}
          categoryLabel={activeCategoryLabel}
          activeSubcategory={activeSubcategoryName}
          allCategorySheets={filteredCategorySheets}
          categoryPacks={filteredCategoryPacks}
          populatedSubcategories={populatedSubcategories}
          sheetSubcategoryById={sheetSubcategoryById}
          seo={activeCategorySeo}
          locale={locale}
          t={t}
          paperSize={paperSize}
          printSetIds={printSetSet}
          onChangePaperSize={setPaperSize}
          onNavigate={navigate}
          onOpenSheet={openSheetPage}
          onTogglePrintSet={togglePrintSet}
          onAddSheetsToPrintSet={addSheetsToPrintSet}
          onColorOnline={openColorOnline}
        />
      )}

      {/* VIEW 4B: SEARCH RESULTS */}
      {route.view === 'search' && (
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-10">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#2A9D8F]">
                <Filter className="w-3.5 h-3.5" />
                <span>Search results</span>
              </div>
              <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                “{route.query}”
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/${locale}/`)}
              className="text-sm font-bold text-[#E63946] hover:underline self-start sm:self-auto shrink-0 cursor-pointer"
            >
              {t.pack.backHome}
            </button>
          </div>

          {filteredCategoryPacks.length > 0 && (
            <section className="mb-10">
              <h2 className="text-lg font-extrabold text-[#0F1E36] dark:text-white mb-4">
                Collections ({filteredCategoryPacks.length})
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
                {filteredCategoryPacks.map((pack) => (
                  <PackCard
                    key={pack.slug}
                    pack={pack}
                    locale={locale}
                    t={t}
                    onOpenPack={(slug) => navigate(`/${locale}/coloring-pages/${slug}`)}
                  />
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-lg font-extrabold text-[#0F1E36] dark:text-white mb-4">
              Printable Coloring Sheets ({filteredCategorySheets.length})
            </h2>
            {filteredCategorySheets.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-center">
                <p className="text-base font-bold text-[#1E293B] dark:text-slate-100">
                  No coloring sheets matched your search.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(`/${locale}/`)}
                  className="mt-4 h-10 px-5 rounded-xl bg-[#E63946] text-white text-sm font-bold cursor-pointer"
                >
                  Explore All Coloring Pages
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
                  {filteredCategorySheets
                    .slice((searchPage - 1) * 24, searchPage * 24)
                    .map((sheet) => (
                      <SheetCard
                        key={sheet.id}
                        sheet={sheet}
                        locale={locale}
                        t={t}
                        paperSize={paperSize}
                        inPrintSet={printSetSet.has(sheet.id)}
                        onOpenSheet={openSheetPage}
                        onTogglePrintSet={togglePrintSet}
                        onColorOnline={openColorOnline}
                      />
                    ))}
                </div>
                <PaginationBar
                  currentPage={searchPage}
                  totalItems={filteredCategorySheets.length}
                  pageSize={24}
                  itemLabel="matching sheets"
                  onPageChange={(nextPage) => {
                    setSearchPage(nextPage);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </section>
        </main>
      )}

      {/* VIEW 5: HOMEPAGE */}
      {(route.view === 'home' || (route.view === 'pack' && !activePack)) && (
        <div className="flex-1">
          {/* Playful Craft Hero Search Section (Compact on Mobile so Artwork Peeks Above the Fold) */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] to-[#FAF8F5] dark:from-[#0F1E36] dark:to-[#0B1320] pt-4 pb-3.5 sm:pt-12 sm:pb-9">
            <div className="max-w-[920px] mx-auto px-3 sm:px-6 text-center">
              <h1 className="text-[22px] sm:text-4xl lg:text-[42px] font-extrabold text-[#0F1E36] dark:text-white tracking-tight leading-[1.15]">
                {t.hero.title}
              </h1>
              <p className="mt-1.5 sm:mt-3 text-xs sm:text-base text-[#475569] dark:text-slate-300 max-w-2xl mx-auto leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                {t.hero.subtitle}
              </p>

              {/* Prominent Pill Search Input */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="mt-3 sm:mt-6 max-w-2xl mx-auto relative flex items-center"
              >
                <input
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder={
                    locale === 'en'
                      ? 'Search coloring pages, holidays, worksheets...'
                      : t.hero.searchPlaceholder
                  }
                  aria-label={t.hero.searchPlaceholder}
                  className="w-full h-11 sm:h-14 pl-4 sm:pl-6 pr-24 sm:pr-32 rounded-full bg-white dark:bg-slate-900 border-2 border-[#E2E8F0] dark:border-slate-700 focus:border-[#E63946] dark:focus:border-[#E63946] text-[#1E293B] dark:text-slate-100 placeholder:text-[#64748B] text-xs sm:text-base font-medium shadow-sm focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 h-8 sm:h-11 px-3.5 sm:px-6 rounded-full bg-[#E63946] hover:bg-[#D62839] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{t.hero.searchButton}</span>
                </button>
              </form>

              {/* Single-Row Horizontal Scrollable Popular Chips on Mobile, Centered Wrap on Desktop */}
              <div className="mt-2.5 sm:mt-4 flex items-center justify-start sm:justify-center sm:flex-wrap gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar whitespace-nowrap -mx-3 px-3 sm:mx-0 sm:px-0 py-0.5">
                <span className="text-[11px] sm:text-xs font-bold text-[#64748B] dark:text-slate-400 mr-0.5 shrink-0">
                  {t.hero.popularLabel}
                </span>
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag.query}
                    type="button"
                    onClick={() => navigate(`/${locale}/search?q=${encodeURIComponent(tag.query)}`)}
                    className="shrink-0 h-7 sm:h-8 px-3 sm:px-3.5 rounded-full bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2A9D8F] hover:text-[#2A9D8F] dark:hover:border-[#6FD8C8] dark:hover:text-[#6FD8C8] text-[11px] sm:text-xs font-bold text-[#1E293B] dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {tag.label[locale] || tag.label.en}
                  </button>
                ))}
              </div>

              {/* Compact Direct Color Online & Custom Upload Bar */}
              <div className="mt-2.5 sm:mt-5 grid grid-cols-2 sm:inline-flex items-center justify-center gap-2 sm:gap-3 max-w-md sm:max-w-none mx-auto">
                <input
                  ref={heroUploadRef}
                  type="file"
                  accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadCustomFile(f);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={openBlankCanvas}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Paintbrush className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="truncate">{t.card.colorOnline}</span>
                </button>
                <button
                  type="button"
                  onClick={() => heroUploadRef.current?.click()}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 hover:border-[#2A9D8F] text-[#0F1E36] dark:text-slate-100 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2A9D8F] shrink-0" />
                  <span className="sm:hidden truncate">{t.hero.uploadShort}</span>
                  <span className="hidden sm:inline">{t.hero.uploadToColor}</span>
                </button>
              </div>

              {/* Global Trust Strip (Replaces Repetitive Card Spec Taglines) */}
              <div className="mt-3 sm:mt-5 pt-2.5 sm:pt-3.5 border-t border-[#E2E8F0]/80 dark:border-slate-800/80 flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-4 gap-y-1 text-[11px] sm:text-xs font-semibold text-[#475569] dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-[#2A9D8F] dark:text-[#6FD8C8]" />
                  <span>{t.hero.trustFree}</span>
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">•</span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-[#2A9D8F] dark:text-[#6FD8C8]" />
                  <span>{t.hero.trustPrintReady}</span>
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">•</span>
                <span>{t.hero.trustPaperSizes}</span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">•</span>
                <span>{t.hero.trustNoSignUp}</span>
              </div>
            </div>
          </section>

          {/* Coming Up Seasonal Holiday Countdown Strip (Real-Date 90-Day Lookahead) */}
          <HolidayStrip
            locale={locale}
            t={t}
            tickerItems={catalogDoc.holidayTicker}
            onSelectPack={handleSelectHolidayTarget}
          />

          {/* Section 1: Trending This Week */}
          <section className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-9 pb-4">
            <div className="flex items-end justify-between gap-4 mb-3 sm:mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-[#38B000]">
                  <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{t.nav.trending}</span>
                </div>
                <h2 className="mt-0.5 sm:mt-1 text-xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                  {t.sections.trendingThisWeek}
                </h2>
                <p className="hidden sm:block mt-1 text-sm text-[#64748B] dark:text-slate-400">
                  {t.sections.trendingSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/${locale}/trending`)}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.sections.viewAll}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
              {catalog.trendingPacks.slice(0, 4).map((pack, idx) => (
                <PackCard
                  key={pack.slug}
                  pack={pack}
                  locale={locale}
                  t={t}
                  priority={idx < 4}
                  showGrowthBadge
                  onOpenPack={(slug) => navigate(`/${locale}/coloring-pages/${slug}`)}
                />
              ))}
            </div>
          </section>

          <AdSlot slotId="home-after-trending" format="leaderboard" />

          {/* Section 2: New Coloring Pages (Illustrated Coloring Sheets Only) */}
          <section className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
                  <Sparkles className="w-4 h-4" />
                  <span>{t.sections.freshBadge}</span>
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                  {t.sections.newColoringPages}
                </h2>
                <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                  {t.sections.newSub}
                </p>
              </div>
              <span className="hidden sm:inline text-xs font-bold text-[#64748B] dark:text-slate-400">
                {t.sections.activeFormat}: {paperSize === 'a4' ? 'A4 (210×297mm)' : `${t.pack.usLetter} (8.5×11in)`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
              {homeNewSheets.map((sheet) => (
                <SheetCard
                  key={sheet.id}
                  sheet={sheet}
                  locale={locale}
                  t={t}
                  paperSize={paperSize}
                  priority={false}
                  inPrintSet={printSetSet.has(sheet.id)}
                  onOpenSheet={openSheetPage}
                  onTogglePrintSet={togglePrintSet}
                  onColorOnline={openColorOnline}
                />
              ))}
            </div>
          </section>

          <AdSlot slotId="home-after-new" format="inline" />

          {/* Section 3: Most Popular Coloring Pages (Exact #1–#4 Sync with /top) */}
          <section className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D97706] dark:text-[#FFB703]">
                  <Trophy className="w-4 h-4" />
                  <span>{t.sections.communityRanked}</span>
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                  {t.sections.top100}
                </h2>
                <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                  {t.sections.top100Sub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/${locale}/top`)}
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.sections.viewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
              {homePopularSheets.map((sheet, idx) => (
                <SheetCard
                  key={sheet.id}
                  sheet={sheet}
                  locale={locale}
                  t={t}
                  paperSize={paperSize}
                  rank={idx + 1}
                  inPrintSet={printSetSet.has(sheet.id)}
                  onOpenSheet={openSheetPage}
                  onTogglePrintSet={togglePrintSet}
                  onColorOnline={openColorOnline}
                />
              ))}
            </div>
          </section>

          {/* Section 3.4: Free Interactive Worksheet Generators (4 Live Tools) */}
          <WorksheetGeneratorsSection locale={locale} onNavigate={navigate} />

          {/* Section 3.5: Dedicated Printable Worksheets & Tracing Row (Separated from Coloring Feeds) */}
          {homeWorksheetSheets.length > 0 && (
            <section className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-6">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
                    <BookOpen className="w-4 h-4" />
                    <span>{t.sections.worksheetsBadge}</span>
                  </div>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                    {t.sections.worksheetsTitle}
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                    {t.sections.worksheetsSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/${locale}/category/worksheets`)}
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.sections.viewAll}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 md:gap-6">
                {homeWorksheetSheets.map((sheet) => (
                  <SheetCard
                    key={sheet.id}
                    sheet={sheet}
                    locale={locale}
                    t={t}
                    paperSize={paperSize}
                    inPrintSet={printSetSet.has(sheet.id)}
                    onOpenSheet={openSheetPage}
                    onTogglePrintSet={togglePrintSet}
                    onColorOnline={openColorOnline}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Section 4: Browse by Theme Directory (Hide Thin Categories < 3 Pages When Fuller Themes Exist) */}
          {populatedCategories.length > 0 && (() => {
            const richCategories = populatedCategories.filter((c) => c.count >= 3);
            const visibleThemeCategories =
              richCategories.length > 0 ? richCategories : populatedCategories;
            return (
              <section className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-10">
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
                    <Layers className="w-4 h-4" />
                    <span>{t.sections.directoryBadge}</span>
                  </div>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
                    {t.sections.browseByTheme}
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                    {t.sections.browseByThemeSub}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
                  {visibleThemeCategories.map((catItem) => (
                    <button
                      key={catItem.id}
                      type="button"
                      onClick={() => navigate(`/${locale}/category/${catItem.id}`)}
                      className="group p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#E63946] dark:hover:border-[#E63946] paper-card-shadow text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
                    >
                      <div className="text-sm sm:text-base font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors">
                        {catItem.label}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        <span>
                          {catItem.count >= 3
                            ? `${catItem.count} ${t.card.pages}`
                            : t.sections.viewAll}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:text-[#E63946] transition-all" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Section 5: Original Coloring & Printable Guides (Editorial Content) */}
          <ColoringGuidesSection
            guides={guidesDoc.guides}
            locale={locale}
            onOpenGuide={(slug) => navigate(`/${locale}/guides/${slug}`)}
            onViewAllGuides={() => navigate(`/${locale}/guides`)}
          />

          {/* FAQ Accordion */}
          <FaqSection t={t} locale={locale} />
        </div>
      )}

      <Footer
        locale={locale}
        t={t}
        populatedCategories={populatedCategories}
        onNavigate={navigate}
        onChangeLocale={handleChangeLocale}
        onOpenCookieSettings={() => setCookieBannerVisible(true)}
      />

      {/* Interactive HTML5 Canvas Color Online Studio — lazy-loaded on demand */}
      {activeSheetModal && (
        <LazyChunkErrorBoundary
          label="Color Online Studio"
          onClose={() => setActiveSheetModal(null)}
        >
          <Suspense
            fallback={
              <div className="fixed inset-0 z-50 bg-[#0F1E36]/80 backdrop-blur-xs flex items-center justify-center">
                <div className="rounded-2xl bg-white dark:bg-slate-900 px-6 py-4 shadow-xl border border-[#E2E8F0] dark:border-slate-700 text-sm font-extrabold text-[#0F1E36] dark:text-white">
                  Opening Color Online Studio...
                </div>
              </div>
            }
          >
            <ColorOnlineModal
              sheet={activeSheetModal}
              availableSheets={catalog.sheets}
              locale={locale}
              t={t}
              paperSize={paperSize}
              onClose={() => setActiveSheetModal(null)}
              onUploadFile={handleUploadCustomFile}
              onNewBlankPage={openBlankCanvas}
              onSelectSheet={openColorOnline}
            />
          </Suspense>
        </LazyChunkErrorBoundary>
      )}

      {/* Auto-Clean Lines Preview Modal for Custom Photo / Image Uploads */}
      {pendingImageUpload && (
        <UploadLineCleanModal
          open={true}
          fileName={pendingImageUpload.fileName}
          imageDataUrl={pendingImageUpload.dataUrl}
          onCancel={() => setPendingImageUpload(null)}
          onConfirm={handleConfirmUploadedImage}
        />
      )}

      {/* Slide-Over Print Set Drawer */}
      <PrintSetDrawer
        open={printTrayOpen}
        sheets={printSetSheets}
        personalizations={printSetPersonalizations}
        locale={locale}
        t={t}
        paperSize={paperSize}
        onChangePaperSize={setPaperSize}
        onClose={() => setPrintTrayOpen(false)}
        onRemoveSheet={removeFromPrintSet}
        onClearAll={clearPrintSet}
        onColorOnline={openColorOnline}
      />

      {/* Unified Bottom-Anchored Overlay Stack (Print Set Bar + Cookie Banner, zero collisions) */}
      <div
        className={`no-print fixed inset-x-0 z-30 pointer-events-none flex flex-col items-center gap-2.5 px-3 sm:px-6 ${
          isSheetDetailView
            ? 'bottom-[calc(118px+env(safe-area-inset-bottom))] md:bottom-0 pb-2.5 md:pb-5'
            : isStickyToolView
              ? 'bottom-[calc(72px+env(safe-area-inset-bottom))] md:bottom-0 pb-2.5 md:pb-5'
              : 'bottom-0 pb-3 sm:pb-5'
        }`}
      >
        <div className={isStickyToolView ? 'hidden md:flex w-full justify-center' : 'w-full flex justify-center'}>
          <FloatingPrintSetBar
            sheets={printSetSheets}
            personalizations={printSetPersonalizations}
            locale={locale}
            t={t}
            paperSize={paperSize}
            collapsible={isStickyToolView}
            onClearAll={clearPrintSet}
            onOpenDrawer={() => setPrintTrayOpen(true)}
          />
        </div>

        <CookieConsentBanner
          visible={cookieBannerVisible}
          t={t}
          onAcceptAll={() => {
            saveCookieConsent('accepted');
            setCookieBannerVisible(false);
          }}
          onEssentialOnly={() => {
            saveCookieConsent('essential');
            setCookieBannerVisible(false);
          }}
          onOpenPrivacyPolicy={() =>
            navigate(locale === 'en' ? '/privacy-policy' : `/${locale}/privacy-policy`)
          }
        />
      </div>
    </div>
  );
}
