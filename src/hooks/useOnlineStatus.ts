import { useEffect, useState } from 'react';

function isNavigatorOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * Verifies real network connectivity using a lightweight, cache-bypassing
 * same-origin probe (`/api/health`) that is never served from the PWA cache.
 * Returns `true` if any HTTP response reaches the server, `false` on network failure.
 */
async function probeNetworkReachable(signal?: AbortSignal): Promise<boolean> {
  if (typeof fetch !== 'function') {
    return !isNavigatorOffline();
  }
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3500);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    await fetch(`/api/health?_=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    // Receiving any HTTP response confirms an active network connection
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export function useOnlineStatus(): boolean {
  // Default strictly to online so the Offline Mode banner is hidden unless
  // both `navigator.onLine === false` AND an active network check confirms offline.
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    let disposed = false;
    let activeController: AbortController | null = null;

    const cancelPendingProbe = () => {
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
    };

    const verifyConnectivity = async () => {
      if (disposed) return;

      // Browser reports online -> immediately treat as online
      if (!isNavigatorOffline()) {
        cancelPendingProbe();
        setIsOnline(true);
        return;
      }

      // Browser reports `navigator.onLine === false` -> verify actual network state
      // to prevent false positives from VPNs, virtual interfaces, or wake events.
      cancelPendingProbe();
      const controller = new AbortController();
      activeController = controller;

      const reachable = await probeNetworkReachable(controller.signal);
      if (disposed || activeController !== controller) return;
      activeController = null;

      if (reachable || !isNavigatorOffline()) {
        setIsOnline(true);
      } else {
        setIsOnline(false);
      }
    };

    const handleOnline = () => {
      cancelPendingProbe();
      setIsOnline(true);
    };

    const handleOffline = () => {
      void verifyConnectivity();
    };

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'hidden') return;
      void verifyConnectivity();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    // Only run an initial probe if the browser claims offline on load
    if (isNavigatorOffline()) {
      void verifyConnectivity();
    }

    // Periodic recovery check while offline in case the browser misses the `online` event
    const retryInterval = window.setInterval(() => {
      if (isNavigatorOffline()) {
        void verifyConnectivity();
      } else {
        setIsOnline(true);
      }
    }, 15000);

    return () => {
      disposed = true;
      cancelPendingProbe();
      window.clearInterval(retryInterval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, []);

  return isOnline;
}
