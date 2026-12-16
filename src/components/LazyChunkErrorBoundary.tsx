import React from 'react';

interface LazyChunkErrorBoundaryProps {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}

interface LazyChunkErrorBoundaryState {
  hasError: boolean;
}

export class LazyChunkErrorBoundary extends React.Component<
  LazyChunkErrorBoundaryProps,
  LazyChunkErrorBoundaryState
> {
  state: LazyChunkErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): LazyChunkErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Handled gracefully by fallback UI without leaking internal stack traces
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Unable to open ${this.props.label}`}
          className="fixed inset-0 z-50 bg-[#0F1E36]/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 p-5 shadow-2xl text-center space-y-3">
            <h2 className="text-base font-extrabold text-[#0F1E36] dark:text-white">
              Could not load {this.props.label}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              Please check your internet connection or reload the page to get the latest version.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-9 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-extrabold cursor-pointer"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onClose();
                }}
                className="h-9 px-4 rounded-xl border border-[#CBD5E1] dark:border-slate-700 text-[#0F1E36] dark:text-slate-200 text-xs font-extrabold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
