export type AdPlacementId =
  | 'home-after-trending'
  | 'home-after-new'
  | 'category-after-grid'
  | 'sheet-detail-sidebar'
  | 'sheet-detail-below-preview'
  | 'pack-detail-mid'
  | 'color-online-sidebar'
  | 'color-online-bottom'
  | (string & {});

const RAW_CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT || '').trim();
const RAW_DEFAULT_SLOT = (import.meta.env.VITE_ADSENSE_DEFAULT_SLOT || '').trim();

const SLOT_ENV_MAP: Record<string, string | undefined> = {
  'home-after-trending': import.meta.env.VITE_ADSENSE_SLOT_HOME_TRENDING,
  'home-after-new': import.meta.env.VITE_ADSENSE_SLOT_HOME_NEW,
  'category-after-grid': import.meta.env.VITE_ADSENSE_SLOT_CATEGORY_GRID,
  'sheet-detail-sidebar': import.meta.env.VITE_ADSENSE_SLOT_SHEET_SIDEBAR,
  'sheet-detail-below-preview': import.meta.env.VITE_ADSENSE_SLOT_SHEET_BELOW,
  'pack-detail-mid': import.meta.env.VITE_ADSENSE_SLOT_PACK_MID,
  'color-online-sidebar': import.meta.env.VITE_ADSENSE_SLOT_COLOR_SIDEBAR,
  'color-online-bottom': import.meta.env.VITE_ADSENSE_SLOT_COLOR_BOTTOM,
};

function normalizePublisherId(raw: string): string | null {
  if (!raw) return null;
  if (/^ca-pub-\d{10,20}$/.test(raw)) return raw;
  if (/^pub-\d{10,20}$/.test(raw)) return `ca-${raw}`;
  return null;
}

function normalizeUnitId(raw?: string): string | null {
  const trimmed = (raw || '').trim();
  if (/^\d{6,20}$/.test(trimmed)) return trimmed;
  return null;
}

export const ADSENSE_CLIENT_ID: string | null = normalizePublisherId(RAW_CLIENT);

export function resolveAdUnitSlotId(placementId: AdPlacementId): string | null {
  const explicit = normalizeUnitId(SLOT_ENV_MAP[placementId]);
  if (explicit) return explicit;
  // Allow passing a direct numeric AdSense unit ID if needed
  const direct = normalizeUnitId(placementId);
  if (direct) return direct;
  return normalizeUnitId(RAW_DEFAULT_SLOT);
}

let adsenseScriptInjected = false;

export function ensureAdSenseScriptLoaded(clientId: string): void {
  if (typeof document === 'undefined' || adsenseScriptInjected) return;

  const expectedSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-clorzilla-adsense="true"], script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (existing) {
    adsenseScriptInjected = true;
    return;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = expectedSrc;
  script.crossOrigin = 'anonymous';
  script.dataset.clorzillaAdsense = 'true';
  document.head.appendChild(script);
  adsenseScriptInjected = true;
}
