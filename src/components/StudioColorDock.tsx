import React, { useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { STUDIO_COLOR_SWATCHES } from '../utils/brush-engine';
import { HorizontalScrollTape } from './HorizontalScrollTape';

interface StudioColorDockProps {
  color: string;
  brushSize: number;
  isRainbowActive: boolean;
  showNoFill: boolean;
  variant?: 'desktop' | 'mobile';
  onSelectColor: (hex: string) => void;
  onBrushSizeChange: (size: number) => void;
  onBrushSizeCommit: () => void;
  onCollapse?: () => void;
}

const MIN_BRUSH_SIZE = 4;
const MAX_BRUSH_SIZE = 60;

export const StudioColorDock: React.FC<StudioColorDockProps> = ({
  color,
  brushSize,
  isRainbowActive,
  showNoFill,
  variant = 'desktop',
  onSelectColor,
  onBrushSizeChange,
  onBrushSizeCommit,
  onCollapse,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const normalizedColor = color.toUpperCase();
  const isCustomColor =
    color !== 'transparent' &&
    !STUDIO_COLOR_SWATCHES.some((s) => s.hex.toUpperCase() === normalizedColor);

  const clampedSize = Math.max(MIN_BRUSH_SIZE, Math.min(MAX_BRUSH_SIZE, brushSize));
  const sizeRatio = (clampedSize - MIN_BRUSH_SIZE) / (MAX_BRUSH_SIZE - MIN_BRUSH_SIZE);
  // Live circular dot preview scaled smoothly between 6px and 34px on desktop, 6px and 22px on mobile
  const previewDotPx = Math.round(6 + sizeRatio * 28);
  const mobilePreviewDotPx = Math.round(6 + sizeRatio * 16);

  const updateSizeFromVerticalPointer = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rel = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const nextSize = Math.round(
      MIN_BRUSH_SIZE + rel * (MAX_BRUSH_SIZE - MIN_BRUSH_SIZE)
    );
    onBrushSizeChange(nextSize);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSizeFromVerticalPointer(e.clientY);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateSizeFromVerticalPointer(e.clientY);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      onBrushSizeCommit();
    }
  };

  const updateSizeFromHorizontalPointer = (clientX: number) => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const nextSize = Math.round(
      MIN_BRUSH_SIZE + rel * (MAX_BRUSH_SIZE - MIN_BRUSH_SIZE)
    );
    onBrushSizeChange(nextSize);
  };

  const handleMobileTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSizeFromHorizontalPointer(e.clientX);
  };

  const handleMobileTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateSizeFromHorizontalPointer(e.clientX);
  };

  const handleMobileTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      onBrushSizeCommit();
    }
  };

  if (variant === 'mobile') {
    return (
      <div
        data-studio-ui="true"
        className="w-full max-w-full min-w-0 overflow-hidden select-none px-2.5 pt-1.5 pb-1 space-y-1"
      >
        {/* Compact 1-Row Horizontal Brush Size Slider (4px - 60px + live dot preview + collapse chevron) */}
        <div className="flex items-center gap-2 h-7">
          <div className="w-7 h-7 rounded-full bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 flex items-center justify-center shrink-0">
            <span
              className="rounded-full border border-black/15 transition-all duration-75"
              style={{
                width: `${mobilePreviewDotPx}px`,
                height: `${mobilePreviewDotPx}px`,
                background: isRainbowActive
                  ? 'linear-gradient(135deg, #EF4444, #FACC15, #22C55E, #3B82F6, #A855F7)'
                  : color === 'transparent'
                  ? '#FFFFFF'
                  : color,
              }}
            />
          </div>

          {/* Touch & Mouse Interactive Horizontal Size Track */}
          <div
            ref={mobileTrackRef}
            role="slider"
            tabIndex={0}
            aria-label="Brush size"
            aria-valuemin={MIN_BRUSH_SIZE}
            aria-valuemax={MAX_BRUSH_SIZE}
            aria-valuenow={clampedSize}
            onPointerDown={handleMobileTrackPointerDown}
            onPointerMove={handleMobileTrackPointerMove}
            onPointerUp={handleMobileTrackPointerUp}
            onPointerCancel={handleMobileTrackPointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                onBrushSizeChange(Math.min(MAX_BRUSH_SIZE, clampedSize + 2));
                onBrushSizeCommit();
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                onBrushSizeChange(Math.max(MIN_BRUSH_SIZE, clampedSize - 2));
                onBrushSizeCommit();
              }
            }}
            className="relative flex-1 h-7 flex items-center cursor-ew-resize touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-full"
          >
            <div className="w-full h-2 rounded-full bg-[#E2E8F0] dark:bg-slate-700 overflow-hidden pointer-events-none">
              <div
                className="h-full bg-[#F97316] rounded-full"
                style={{ width: `${Math.round(sizeRatio * 100)}%` }}
              />
            </div>
            <span
              aria-hidden="true"
              style={{ left: `${Math.round(sizeRatio * 100)}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F97316] border-2 border-white shadow-md pointer-events-none"
            />
          </div>

          <span className="text-[11px] font-extrabold tabular-nums text-[#EA580C] dark:text-orange-400 w-9 text-right shrink-0">
            {clampedSize}px
          </span>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              aria-label="Hide colors bar"
              title="Minimize strip"
              className="w-7 h-7 rounded-lg bg-[#F1F5F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Single-Row Horizontal Scrollable Swatch Tape + Rainbow Color Wheel + Optional No Fill */}
        <HorizontalScrollTape
          ariaLabel="Color swatches"
          contentClassName="gap-2 py-1 px-0.5"
        >
          {/* Rainbow Color Wheel Custom Picker first for instant access */}
          <label
            title="Custom Color Wheel"
            aria-label="Pick any custom color"
            style={{
              background:
                'conic-gradient(#EF4444, #F97316, #FACC15, #22C55E, #06B6D4, #3B82F6, #A855F7, #EC4899, #EF4444)',
            }}
            className={`relative w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform shrink-0 ${
              isCustomColor
                ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-slate-900 scale-105'
                : ''
            }`}
          >
            <span
              className="w-3 h-3 rounded-full border-2 border-white shadow-xs"
              style={{
                backgroundColor: color === 'transparent' ? '#FFFFFF' : color,
              }}
            />
            <input
              type="color"
              value={color === 'transparent' ? '#F97316' : color}
              onChange={(e) => onSelectColor(e.target.value)}
              className="sr-only"
            />
          </label>

          {/* Optional No Fill Swatch */}
          {showNoFill && (
            <button
              type="button"
              aria-label="No Fill"
              aria-pressed={color === 'transparent'}
              title="No Fill (Transparent)"
              onClick={() => onSelectColor('transparent')}
              className={`relative w-8 h-8 rounded-full bg-white border border-[#CBD5E1] overflow-hidden flex items-center justify-center cursor-pointer shrink-0 ${
                color === 'transparent'
                  ? 'ring-2 ring-offset-2 ring-[#F97316] scale-105'
                  : ''
              }`}
            >
              <span className="w-9 h-0.5 bg-[#EF4444] -rotate-45 block" />
            </button>
          )}

          {STUDIO_COLOR_SWATCHES.map((swatch) => {
            const active = normalizedColor === swatch.hex.toUpperCase();
            const isLight =
              swatch.hex.toUpperCase() === '#FFFFFF' ||
              swatch.hex.toUpperCase() === '#FDE047' ||
              swatch.hex.toUpperCase() === '#FDE2CC';
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.name}
                aria-pressed={active}
                title={swatch.name}
                onClick={() => onSelectColor(swatch.hex)}
                style={{ backgroundColor: swatch.hex }}
                className={`w-8 h-8 rounded-full transition-transform cursor-pointer shrink-0 ${
                  isLight
                    ? 'border border-[#CBD5E1] dark:border-slate-500'
                    : 'border border-black/10'
                } ${
                  active
                    ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-slate-900 scale-105 shadow-xs'
                    : ''
                }`}
              />
            );
          })}
        </HorizontalScrollTape>
      </div>
    );
  }

  return (
    <aside
      data-studio-ui="true"
      aria-label="Colors and Brush Size"
      className="hidden md:flex flex-col w-[94px] xl:w-[104px] shrink-0 bg-white dark:bg-[#111C2D] border-l border-[#D8E2DF] dark:border-slate-800 select-none z-20"
    >
      {/* Top: 2-Column Grid of 22 Large Circular Swatches + 1 Rainbow Color Wheel (+ No Fill) */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pt-2.5 pb-2 [scrollbar-width:thin]">
        <div className="grid grid-cols-2 gap-x-2 gap-y-2 justify-items-center">
          {STUDIO_COLOR_SWATCHES.map((swatch) => {
            const active = normalizedColor === swatch.hex.toUpperCase();
            const isLight =
              swatch.hex.toUpperCase() === '#FFFFFF' ||
              swatch.hex.toUpperCase() === '#FDE047' ||
              swatch.hex.toUpperCase() === '#FDE2CC';
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.name}
                aria-pressed={active}
                title={swatch.name}
                onClick={() => onSelectColor(swatch.hex)}
                style={{ backgroundColor: swatch.hex }}
                className={`w-8 h-8 xl:w-[34px] xl:h-[34px] rounded-full transition-transform cursor-pointer ${
                  isLight
                    ? 'border border-[#CBD5E1] dark:border-slate-500'
                    : 'border border-black/10'
                } ${
                  active
                    ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-[#111C2D] scale-110 shadow-sm'
                    : 'hover:scale-105'
                }`}
              />
            );
          })}

          {/* Rainbow Color Wheel Custom Picker */}
          <label
            title="Custom Color Wheel"
            aria-label="Pick any custom color"
            style={{
              background:
                'conic-gradient(#EF4444, #F97316, #FACC15, #22C55E, #06B6D4, #3B82F6, #A855F7, #EC4899, #EF4444)',
            }}
            className={`relative w-8 h-8 xl:w-[34px] xl:h-[34px] rounded-full flex items-center justify-center cursor-pointer transition-transform ${
              isCustomColor
                ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-[#111C2D] scale-110 shadow-sm'
                : 'hover:scale-105'
            } ${showNoFill ? '' : 'col-span-2'}`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs"
              style={{
                backgroundColor: color === 'transparent' ? '#FFFFFF' : color,
              }}
            />
            <input
              type="color"
              value={color === 'transparent' ? '#F97316' : color}
              onChange={(e) => onSelectColor(e.target.value)}
              className="sr-only"
            />
          </label>

          {/* Optional "No Fill" Swatch when Fill or Shapes is active */}
          {showNoFill && (
            <button
              type="button"
              aria-label="No Fill"
              aria-pressed={color === 'transparent'}
              title="No Fill (Transparent)"
              onClick={() => onSelectColor('transparent')}
              className={`relative w-8 h-8 xl:w-[34px] xl:h-[34px] rounded-full bg-white border border-[#CBD5E1] overflow-hidden flex items-center justify-center cursor-pointer transition-transform ${
                color === 'transparent'
                  ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-[#111C2D] scale-110'
                  : 'hover:scale-105'
              }`}
            >
              <span className="w-10 h-0.5 bg-[#EF4444] -rotate-45 block" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom: Vertical Tapered Brush Size Slider + Live Circular Dot Size Preview */}
      <div className="shrink-0 px-2.5 pt-2.5 pb-3 border-t border-[#E2E8F0] dark:border-slate-800 flex flex-col items-center gap-2 bg-[#F8FAFC]/80 dark:bg-slate-900/40">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          Size
        </span>

        {/* Tapered Vertical Interactive Slider */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Brush size"
          aria-valuemin={MIN_BRUSH_SIZE}
          aria-valuemax={MAX_BRUSH_SIZE}
          aria-valuenow={clampedSize}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
              e.preventDefault();
              onBrushSizeChange(Math.min(MAX_BRUSH_SIZE, clampedSize + 2));
              onBrushSizeCommit();
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
              e.preventDefault();
              onBrushSizeChange(Math.max(MIN_BRUSH_SIZE, clampedSize - 2));
              onBrushSizeCommit();
            }
          }}
          className="relative w-10 h-[108px] flex items-center justify-center cursor-ns-resize touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
        >
          {/* Tapered SVG Wedge (thick at top, thin at bottom) */}
          <svg
            viewBox="0 0 24 108"
            aria-hidden="true"
            className="w-6 h-[104px] pointer-events-none"
          >
            <defs>
              <linearGradient id="clorzillaSizeTaper" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <path
              d="M4 6 C4 2.5, 20 2.5, 20 6 L14 102 C14 104, 10 104, 10 102 Z"
              fill="url(#clorzillaSizeTaper)"
            />
          </svg>

          {/* Draggable Coral Thumb */}
          <span
            aria-hidden="true"
            style={{
              top: `${Math.round((1 - sizeRatio) * 86 + 6)}%`,
            }}
            className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F97316] border-2 border-white shadow-md pointer-events-none"
          />
        </div>

        {/* Live Circular Dot Size Preview */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 flex items-center justify-center shadow-inner">
            <span
              className="rounded-full border border-black/15 transition-all duration-75"
              style={{
                width: `${previewDotPx}px`,
                height: `${previewDotPx}px`,
                background: isRainbowActive
                  ? 'linear-gradient(135deg, #EF4444, #FACC15, #22C55E, #3B82F6, #A855F7)'
                  : color === 'transparent'
                  ? '#FFFFFF'
                  : color,
              }}
            />
          </div>
          <span className="text-[11px] font-extrabold tabular-nums text-[#475569] dark:text-slate-300">
            {clampedSize}px
          </span>
        </div>
      </div>
    </aside>
  );
};
