import { useEffect } from 'react';
import { Locale } from '../types';
import {
  HreflangAlternate,
  OG_LOCALE_MAP,
  SITE_NAME,
  resolveSocialImageUrl,
} from '../utils/seo-meta';

const GA_MEASUREMENT_ID = 'G-KFVH6YM0BY';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let lastTrackedPath: string | null =
  typeof window !== 'undefined'
    ? `${window.location.pathname}${window.location.search}`
    : null;

export interface SeoConfig {
  title: string;
  description: string;
  locale: Locale;
  path: string;
  ogType?: 'website' | 'article';
  image?: string;
  imageAlt?: string;
  robots?: string;
  alternates?: HreflangAlternate[];
  jsonLd?: Record<string, unknown>;
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
}

function removeMeta(selector: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.remove();
}

export function useSeo({
  title,
  description,
  locale,
  path,
  ogType = 'website',
  image,
  imageAlt,
  robots = 'index, follow, max-image-preview:large',
  alternates,
  jsonLd,
}: SeoConfig) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = locale;

    const origin = window.location.origin;
    const fullUrl = `${origin}${path}`;
    const ogLocale = OG_LOCALE_MAP[locale] || 'en_US';
    const resolvedImage = resolveSocialImageUrl(image, origin);
    const finalImageAlt = imageAlt || title;

    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: robots });

    // Open Graph
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: ogType });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE_NAME });
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: ogLocale });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: description,
    });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: fullUrl });
    upsertMeta('meta[property="og:image"]', {
      property: 'og:image',
      content: resolvedImage.url,
    });
    upsertMeta('meta[property="og:image:secure_url"]', {
      property: 'og:image:secure_url',
      content: resolvedImage.url,
    });
    upsertMeta('meta[property="og:image:alt"]', {
      property: 'og:image:alt',
      content: finalImageAlt,
    });

    if (resolvedImage.type) {
      upsertMeta('meta[property="og:image:type"]', {
        property: 'og:image:type',
        content: resolvedImage.type,
      });
    } else {
      removeMeta('meta[property="og:image:type"]');
    }

    if (resolvedImage.width && resolvedImage.height) {
      upsertMeta('meta[property="og:image:width"]', {
        property: 'og:image:width',
        content: String(resolvedImage.width),
      });
      upsertMeta('meta[property="og:image:height"]', {
        property: 'og:image:height',
        content: String(resolvedImage.height),
      });
    } else {
      removeMeta('meta[property="og:image:width"]');
      removeMeta('meta[property="og:image:height"]');
    }

    // Twitter / X Card
    upsertMeta('meta[name="twitter:card"]', {
      name: 'twitter:card',
      content: 'summary_large_image',
    });
    upsertMeta('meta[name="twitter:url"]', { name: 'twitter:url', content: fullUrl });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: description,
    });
    upsertMeta('meta[name="twitter:image"]', {
      name: 'twitter:image',
      content: resolvedImage.url,
    });
    upsertMeta('meta[name="twitter:image:alt"]', {
      name: 'twitter:image:alt',
      content: finalImageAlt,
    });

    // Canonical Link
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = fullUrl;

    // Hreflang Alternates (replaces any edge-injected or prior SPA hreflang tags)
    document
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((el) => el.remove());

    if (alternates && alternates.length > 0) {
      for (const alt of alternates) {
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = alt.hreflang;
        link.href = alt.href;
        link.setAttribute('data-clorzilla-hreflang', 'true');
        document.head.appendChild(link);
      }
    }

    // Structured Data (JSON-LD)
    const scriptId = 'colorworld-dynamic-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    } else if (scriptEl) {
      scriptEl.remove();
    }

    // Google Analytics 4 SPA page_view tracking (skip initial landing load & /admin)
    if (lastTrackedPath !== path) {
      const isInitialRootRedirect =
        lastTrackedPath === '/' && /^\/[a-z]{2}\/$/.test(path);
      lastTrackedPath = path;

      if (
        !isInitialRootRedirect &&
        !path.startsWith('/admin') &&
        typeof window.gtag === 'function'
      ) {
        window.gtag('config', GA_MEASUREMENT_ID, {
          page_path: path,
          page_title: title,
          page_location: fullUrl,
        });
      }
    }
  }, [title, description, locale, path, ogType, image, imageAlt, robots, alternates, jsonLd]);
}
