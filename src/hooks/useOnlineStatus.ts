import { useEffect, useState } from 'react';

function readIsOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(readIsOnline);

  useEffect(() => {
    const syncStatus = () => setIsOnline(readIsOnline());
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(readIsOnline());

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', syncStatus);
    document.addEventListener('visibilitychange', syncStatus);

    syncStatus();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', syncStatus);
      document.removeEventListener('visibilitychange', syncStatus);
    };
  }, []);

  return isOnline;
}
