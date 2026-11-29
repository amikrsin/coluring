import React, { useEffect, useRef } from 'react';
import {
  ADSENSE_CLIENT_ID,
  ensureAdSenseScriptLoaded,
  resolveAdUnitSlotId,
} from '../config/adsense';
import { loadCookieConsent } from './CookieConsentBanner';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>> & {
      requestNonPersonalizedAds?: number;
    };
  }
}

interface AdSlotProps {
  slotId: string;
  format?: 'leaderboard' | 'inline' | 'sidebar' | 'compact';
}

export const AdSlot: React.FC<AdSlotProps> = ({ slotId, format = 'leaderboard' }) => {
  const isSidebar = format === 'sidebar';
  const isCompact = format === 'compact';

  const unitSlotId = resolveAdUnitSlotId(slotId);
  const isAdSenseLive = Boolean(ADSENSE_CLIENT_ID && unitSlotId);

  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!isAdSenseLive || !ADSENSE_CLIENT_ID) return;
    const insEl = insRef.current;
    if (!insEl || pushedRef.current || insEl.getAttribute('data-adsbygoogle-status')) {
      return;
    }

    ensureAdSenseScriptLoaded(ADSENSE_CLIENT_ID);
    pushedRef.current = true;

    try {
      const consent = loadCookieConsent();
      const queue = (window.adsbygoogle = window.adsbygoogle || []);
      if (consent === 'essential') {
        queue.requestNonPersonalizedAds = 1;
      }
      queue.push({});
    } catch {
      // Ignore ad-blocker or blocked third-party script errors gracefully
    }
  }, [isAdSenseLive, unitSlotId]);

  const minHeightClass = isSidebar
    ? 'min-h-[250px]'
    : isCompact
    ? 'min-h-[56px] sm:min-h-[68px]'
    : format === 'leaderboard'
    ? 'min-h-[90px]'
    : 'min-h-[110px]';

  const adsenseFormat = isSidebar
    ? 'rectangle'
    : isCompact || format === 'leaderboard'
    ? 'horizontal'
    : 'auto';

  if (!isAdSenseLive || !ADSENSE_CLIENT_ID || !unitSlotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      className={`clorzilla-ad-slot no-print ${
        isSidebar || isCompact
          ? 'w-full'
          : 'max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 my-6'
      }`}
    >
      <div
        className={`w-full rounded-xl overflow-hidden bg-[#F4F1EA]/40 dark:bg-slate-900/40 flex flex-col items-center justify-center ${minHeightClass}`}
      >
        <span className="text-[10px] font-semibold tracking-wide uppercase text-[#94A3B8] dark:text-slate-500 pt-1">
          Advertisement
        </span>
        <ins
          ref={insRef}
          className={`adsbygoogle block w-full ${minHeightClass}`}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={unitSlotId}
          data-ad-format={adsenseFormat}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};

