import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { TranslationDictionary } from '../i18n/translations';

interface OfflineIndicatorProps {
  t?: TranslationDictionary;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ t }) => {
  const isOnline = useOnlineStatus();
  const isStrictlyOffline =
    !isOnline && typeof navigator !== 'undefined' && navigator.onLine === false;

  if (!isStrictlyOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print w-full bg-[#0F1E36] text-white border-b border-[#FFB703]/40 px-4 py-2 text-xs font-bold"
    >
      <div className="max-w-[1280px] mx-auto flex items-center justify-center gap-2 text-center flex-wrap">
        <WifiOff className="w-3.5 h-3.5 text-[#FFB703] shrink-0" />
        <span>{t?.offline.message || 'Offline Mode — Cached coloring pages are ready'}</span>
      </div>
    </div>
  );
};
