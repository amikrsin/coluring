import React from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

class RootErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {hasError: boolean}
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): {hasError: boolean} {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#0F1E36] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#E2E8F0] p-6 text-center shadow-sm">
            <h1 className="text-xl font-extrabold">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#475569]">
              Please refresh the page to continue browsing Clorzilla coloring pages.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 h-10 px-5 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-sm font-extrabold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Recover cleanly if a cached shell ever requests a stale hashed chunk after deployment
window.addEventListener('vite:preloadError', () => {
  try {
    const retryKey = 'clorzilla_chunk_reload_once';
    if (!sessionStorage.getItem(retryKey)) {
      sessionStorage.setItem(retryKey, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

try {
  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let hasReloadedForUpdate = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || hasReloadedForUpdate) return;
      hasReloadedForUpdate = true;
      window.location.reload();
    });
  }

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      // Check immediately for a newer build on page open
      void registration.update().catch(() => {});

      // Re-check whenever the visitor returns to the tab
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          void registration.update().catch(() => {});
        }
      });

      // Periodic check while a tab stays open
      window.setInterval(() => {
        void registration.update().catch(() => {});
      }, 30 * 60 * 1000);
    },
  });
} catch {
  // Never block React mounting if Service Worker registration fails in restricted browsers
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  );
}
