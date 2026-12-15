import React, { useRef } from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight,
  ChevronDown,
  CircleDot,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { STUDIO_COLOR_SWATCHES } from '../utils/brush-engine';
import {
  FillMode,
  GRADIENT_PRESETS,
  GradientDirection,
  GradientFillConfig,
  buildCssGradient,
  swapGradientConfig,
} from '../utils/flood-fill';
import { HorizontalScrollTape } from './HorizontalScrollTape';

interface StudioColorDockProps {
  color: string;
  brushSize: number;
  isRainbowActive: boolean;
  showNoFill: boolean;
  isFillToolActive?: boolean;
  fillMode?: FillMode;
  gradientConfig?: GradientFillConfig;
  activeGradientStop?: 1 | 2;
  fillPopoverOpen?: boolean;
  variant?: 'desktop' | 'mobile';
  onSelectColor: (hex: string) => void;
  onBrushSizeChange: (size: number) => void;
  onBrushSizeCommit: () => void;
  onChangeFillMode?: (mode: FillMode) => void;
  onChangeGradientConfig?: (next: GradientFillConfig) => void;
  onChangeActiveGradientStop?: (stop: 1 | 2) => void;
  onToggleFillPopover?: (open: boolean) => void;
  onCollapse?: () => void;
}

const MIN_BRUSH_SIZE = 4;
const MAX_BRUSH_SIZE = 60;

const DEFAULT_GRADIENT_CONFIG: GradientFillConfig = {
  color1: GRADIENT_PRESETS[0].color1,
  color2: GRADIENT_PRESETS[0].color2,
  midStops: GRADIENT_PRESETS[0].midStops,
  direction: 'vertical',
  presetId: GRADIENT_PRESETS[0].id,
};

const DIRECTION_OPTIONS: Array<{
  id: GradientDirection;
  label: string;
  shortLabel: string;
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'vertical',
    label: 'Vertical',
    shortLabel: 'Top-Bot',
    title: 'Vertical (Top to Bottom)',
    Icon: ArrowDown,
  },
  {
    id: 'horizontal',
    label: 'Horizontal',
    shortLabel: 'Left-Right',
    title: 'Horizontal (Left to Right)',
    Icon: ArrowRight,
  },
  {
    id: 'diagonal',
    label: 'Diagonal',
    shortLabel: 'Diag',
    title: 'Diagonal',
    Icon: ArrowDownRight,
  },
  {
    id: 'radial',
    label: 'Radial',
    shortLabel: 'Radial',
    title: 'Radial (Center to Edge)',
    Icon: CircleDot,
  },
];

export const StudioColorDock: React.FC<StudioColorDockProps> = ({
  color,
  brushSize,
  isRainbowActive,
  showNoFill,
  isFillToolActive = false,
  fillMode = 'solid',
  gradientConfig = DEFAULT_GRADIENT_CONFIG,
  activeGradientStop = 1,
  fillPopoverOpen = false,
  variant = 'desktop',
  onSelectColor,
  onBrushSizeChange,
  onBrushSizeCommit,
  onChangeFillMode,
  onChangeGradientConfig,
  onChangeActiveGradientStop,
  onToggleFillPopover,
  onCollapse,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const isGradientFillActive = isFillToolActive && fillMode === 'gradient';
  const activeSwatchColor = isGradientFillActive
    ? activeGradientStop === 1
      ? gradientConfig.color1
      : gradientConfig.color2
    : color;
  const normalizedColor = activeSwatchColor.toUpperCase();
  const isCustomColor =
    activeSwatchColor !== 'transparent' &&
    !STUDIO_COLOR_SWATCHES.some((s) => s.hex.toUpperCase() === normalizedColor);

  const clampedSize = Math.max(MIN_BRUSH_SIZE, Math.min(MAX_BRUSH_SIZE, brushSize));
  const sizeRatio = (clampedSize - MIN_BRUSH_SIZE) / (MAX_BRUSH_SIZE - MIN_BRUSH_SIZE);
  // Live circular dot preview scaled smoothly between 6px and 34px on desktop, 6px and 22px on mobile
  const previewDotPx = Math.round(6 + sizeRatio * 28);
  const mobilePreviewDotPx = Math.round(6 + sizeRatio * 16);
  const liveGradientCss = buildCssGradient(gradientConfig);

  const handleSelectFillMode = (mode: FillMode) => {
    onChangeFillMode?.(mode);
    if (mode === 'gradient') {
      onToggleFillPopover?.(true);
    } else {
      onToggleFillPopover?.(false);
    }
  };

  const handleGradientColorPick = (stop: 1 | 2, hex: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    const normalized = hex.toUpperCase();
    onChangeActiveGradientStop?.(stop);
    onChangeGradientConfig?.({
      ...gradientConfig,
      color1: stop === 1 ? normalized : gradientConfig.color1,
      color2: stop === 2 ? normalized : gradientConfig.color2,
      midStops: undefined,
      presetId: undefined,
    });
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = GRADIENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChangeFillMode?.('gradient');
    onChangeGradientConfig?.({
      color1: preset.color1,
      color2: preset.color2,
      midStops: preset.midStops ? [...preset.midStops] : undefined,
      direction: gradientConfig.direction,
      presetId: preset.id,
    });
  };

  const handleSwapColors = () => {
    onChangeGradientConfig?.(swapGradientConfig(gradientConfig));
  };

  const handleDirectionChange = (direction: GradientDirection) => {
    onChangeGradientConfig?.({
      ...gradientConfig,
      direction,
    });
  };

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

  const renderFillSettingsPopover = (isMobilePopover: boolean) => {
    if (!isFillToolActive || !fillPopoverOpen) return null;
    return (
      <div
        data-studio-ui="true"
        role="dialog"
        aria-label="Fill mode and gradient settings"
        onPointerDown={(e) => e.stopPropagation()}
        className={
          isMobilePopover
            ? 'fixed left-1/2 -translate-x-1/2 bottom-[132px] z-40 w-[min(340px,calc(100vw-20px))] p-3 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl space-y-2.5'
            : 'absolute right-[calc(100%+10px)] top-2.5 z-30 w-[264px] p-3.5 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl space-y-3'
        }
      >
        {/* Header + Compact Solid | Gradient Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Fill mode"
            className="flex-1 grid grid-cols-2 p-0.5 rounded-xl bg-[#F1F5F9] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={fillMode === 'solid'}
              onClick={() => onChangeFillMode?.('solid')}
              className={`h-7 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                fillMode === 'solid'
                  ? 'bg-white dark:bg-slate-700 text-[#0F1E36] dark:text-white shadow-xs'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36]'
              }`}
            >
              Solid
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={fillMode === 'gradient'}
              onClick={() => onChangeFillMode?.('gradient')}
              className={`h-7 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                fillMode === 'gradient'
                  ? 'bg-[#F97316] text-white shadow-xs'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36]'
              }`}
            >
              Gradient
            </button>
          </div>
          <button
            type="button"
            onClick={() => onToggleFillPopover?.(false)}
            aria-label="Close fill settings"
            className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-[#64748B] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {fillMode === 'solid' ? (
          <p className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 leading-snug">
            Tap any color swatch to fill areas with a solid color, or switch to{' '}
            <button
              type="button"
              onClick={() => onChangeFillMode?.('gradient')}
              className="font-extrabold text-[#EA580C] underline cursor-pointer"
            >
              Gradient
            </button>{' '}
            for smooth color blends.
          </p>
        ) : (
          <>
            {/* Live Gradient Preview Strip */}
            <div
              className="w-full h-7 rounded-xl border border-black/10 shadow-inner"
              style={{ background: liveGradientCss }}
              aria-label="Active gradient preview"
            />

            {/* Color 1 + Swap + Color 2 Pickers */}
            <div className="flex items-center gap-1.5">
              <div
                onClick={() => onChangeActiveGradientStop?.(1)}
                className={`flex-1 p-1.5 rounded-xl border-2 flex items-center gap-2 transition-colors cursor-pointer ${
                  activeGradientStop === 1
                    ? 'border-[#F97316] bg-[#FFF7ED]/70 dark:bg-orange-500/15'
                    : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70'
                }`}
              >
                <label
                  title="Pick Color 1"
                  aria-label="Gradient Color 1"
                  className="relative w-7 h-7 rounded-lg border border-black/15 shrink-0 cursor-pointer shadow-xs block"
                  style={{ backgroundColor: gradientConfig.color1 }}
                >
                  <input
                    type="color"
                    value={gradientConfig.color1}
                    onChange={(e) => handleGradientColorPick(1, e.target.value)}
                    className="sr-only"
                  />
                </label>
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold text-[#0F1E36] dark:text-white leading-tight">
                    Color 1
                  </div>
                  <div className="text-[9px] font-mono font-semibold text-[#64748B] dark:text-slate-400 uppercase truncate">
                    {gradientConfig.color1}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSwapColors}
                title="Swap Colors"
                aria-label="Swap gradient colors"
                className="w-8 h-9 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#F97316] hover:text-[#EA580C] text-[#475569] dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>

              <div
                onClick={() => onChangeActiveGradientStop?.(2)}
                className={`flex-1 p-1.5 rounded-xl border-2 flex items-center gap-2 transition-colors cursor-pointer ${
                  activeGradientStop === 2
                    ? 'border-[#F97316] bg-[#FFF7ED]/70 dark:bg-orange-500/15'
                    : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70'
                }`}
              >
                <label
                  title="Pick Color 2"
                  aria-label="Gradient Color 2"
                  className="relative w-7 h-7 rounded-lg border border-black/15 shrink-0 cursor-pointer shadow-xs block"
                  style={{ backgroundColor: gradientConfig.color2 }}
                >
                  <input
                    type="color"
                    value={gradientConfig.color2}
                    onChange={(e) => handleGradientColorPick(2, e.target.value)}
                    className="sr-only"
                  />
                </label>
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold text-[#0F1E36] dark:text-white leading-tight">
                    Color 2
                  </div>
                  <div className="text-[9px] font-mono font-semibold text-[#64748B] dark:text-slate-400 uppercase truncate">
                    {gradientConfig.color2}
                  </div>
                </div>
              </div>
            </div>

            {/* Direction / Style Selector */}
            <div className="space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Direction
              </div>
              <div className="grid grid-cols-4 gap-1">
                {DIRECTION_OPTIONS.map(({ id, shortLabel, title, Icon }) => {
                  const active = gradientConfig.direction === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      title={title}
                      onClick={() => handleDirectionChange(id)}
                      className={`h-11 px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                          : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#475569] dark:text-slate-300 hover:border-[#FDBA74]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-[9px] font-extrabold leading-none">{shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6 Kid-Friendly Gradient Presets */}
            <div className="space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Kid Presets
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {GRADIENT_PRESETS.map((preset) => {
                  const active = gradientConfig.presetId === preset.id;
                  const presetCss = buildCssGradient({
                    color1: preset.color1,
                    color2: preset.color2,
                    midStops: preset.midStops,
                    direction: gradientConfig.direction,
                  });
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleApplyPreset(preset.id)}
                      className={`p-1 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        active
                          ? 'border-[#F97316] bg-[#FFF7ED] dark:bg-orange-500/20 shadow-xs'
                          : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 hover:border-[#FDBA74]'
                      }`}
                    >
                      <span
                        className="w-full h-5 rounded-lg border border-black/10 block"
                        style={{ background: presetCss }}
                      />
                      <span className="text-[10px] font-extrabold text-[#0F1E36] dark:text-slate-100 leading-none pb-0.5">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  if (variant === 'mobile') {
    return (
      <div
        data-studio-ui="true"
        className="relative w-full max-w-full min-w-0 select-none px-2.5 pt-1.5 pb-1 space-y-1"
      >
        {renderFillSettingsPopover(true)}

        {/* Row 1: When Fill tool is active -> Compact Solid | Gradient Bar; Otherwise -> Brush Size Slider */}
        {isFillToolActive ? (
          <div className="flex items-center gap-1.5 h-7">
            <div
              role="tablist"
              aria-label="Fill mode"
              className="flex items-center p-0.5 rounded-lg bg-[#F1F5F9] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={fillMode === 'solid'}
                onClick={() => handleSelectFillMode('solid')}
                className={`h-6 px-2.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer ${
                  fillMode === 'solid'
                    ? 'bg-white dark:bg-slate-700 text-[#0F1E36] dark:text-white shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                Solid
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={fillMode === 'gradient'}
                onClick={() => handleSelectFillMode('gradient')}
                className={`h-6 px-2.5 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer ${
                  fillMode === 'gradient'
                    ? 'bg-[#F97316] text-white shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                Gradient
              </button>
            </div>

            {isGradientFillActive ? (
              <div className="flex-1 min-w-0 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleFillPopover?.(!fillPopoverOpen)}
                  aria-expanded={fillPopoverOpen}
                  className="flex-1 min-w-0 h-7 px-2 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="w-8 h-4 rounded-md border border-black/15 shrink-0"
                    style={{ background: liveGradientCss }}
                  />
                  <span className="text-[11px] font-extrabold text-[#0F1E36] dark:text-slate-100 truncate">
                    {fillPopoverOpen ? 'Done' : 'Customize'}
                  </span>
                  <SlidersHorizontal className="w-3 h-3 text-[#EA580C] ml-auto shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={handleSwapColors}
                  aria-label="Swap gradient colors"
                  title="Swap Colors"
                  className="w-7 h-7 rounded-lg border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#475569] dark:text-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <span className="flex-1 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                Tap any area to fill
              </span>
            )}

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
        ) : (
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
        )}

        {/* Single-Row Horizontal Scrollable Swatch / Gradient Preset Tape */}
        <HorizontalScrollTape
          resetKey={isGradientFillActive ? 'gradient' : 'solid'}
          ariaLabel={isGradientFillActive ? 'Gradient presets and colors' : 'Color swatches'}
          contentClassName="gap-2 py-1 px-0.5"
        >
          {isGradientFillActive &&
            GRADIENT_PRESETS.map((preset) => {
              const active = gradientConfig.presetId === preset.id;
              const presetCss = buildCssGradient({
                color1: preset.color1,
                color2: preset.color2,
                midStops: preset.midStops,
                direction: gradientConfig.direction,
              });
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`h-8 px-2 rounded-full border-2 flex items-center gap-1.5 shrink-0 cursor-pointer transition-transform ${
                    active
                      ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 scale-105'
                      : 'border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                    style={{ background: presetCss }}
                  />
                  <span className="text-[10px] font-extrabold leading-none">{preset.name}</span>
                </button>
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
            className={`relative w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform shrink-0 ${
              isCustomColor
                ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-slate-900 scale-105'
                : ''
            }`}
          >
            <span
              className="w-3 h-3 rounded-full border-2 border-white shadow-xs"
              style={{
                backgroundColor:
                  activeSwatchColor === 'transparent' ? '#FFFFFF' : activeSwatchColor,
              }}
            />
            <input
              type="color"
              value={activeSwatchColor === 'transparent' ? '#F97316' : activeSwatchColor}
              onChange={(e) => onSelectColor(e.target.value)}
              className="sr-only"
            />
          </label>

          {/* Optional No Fill Swatch (hidden in Gradient mode) */}
          {showNoFill && !isGradientFillActive && (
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
      className="relative hidden md:flex flex-col w-[94px] xl:w-[104px] shrink-0 bg-white dark:bg-[#111C2D] border-l border-[#D8E2DF] dark:border-slate-800 select-none z-20"
    >
      {/* Floating Fill Mode & Gradient Settings Popover (anchored cleanly beside right color dock) */}
      {renderFillSettingsPopover(false)}

      {/* Compact Fill Mode Toggle Header ONLY when Fill (Paint Bucket) is active */}
      {isFillToolActive && (
        <div className="shrink-0 px-2 pt-2 pb-1.5 border-b border-[#E2E8F0] dark:border-slate-800 space-y-1.5 bg-[#F8FAFC]/80 dark:bg-slate-900/40">
          <div
            role="tablist"
            aria-label="Fill mode"
            className="grid grid-cols-2 p-0.5 rounded-lg bg-[#E2E8F0]/70 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={fillMode === 'solid'}
              onClick={() => handleSelectFillMode('solid')}
              className={`h-6 rounded-md text-[10px] font-extrabold transition-all cursor-pointer ${
                fillMode === 'solid'
                  ? 'bg-white dark:bg-slate-700 text-[#0F1E36] dark:text-white shadow-xs'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36]'
              }`}
            >
              Solid
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={fillMode === 'gradient'}
              onClick={() => handleSelectFillMode('gradient')}
              className={`h-6 rounded-md text-[10px] font-extrabold transition-all cursor-pointer ${
                fillMode === 'gradient'
                  ? 'bg-[#F97316] text-white shadow-xs'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36]'
              }`}
            >
              Grad
            </button>
          </div>

          {isGradientFillActive && (
            <button
              type="button"
              onClick={() => onToggleFillPopover?.(!fillPopoverOpen)}
              aria-expanded={fillPopoverOpen}
              title="Customize Gradient Fill colors, direction & presets"
              className={`w-full p-1 rounded-lg border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                fillPopoverOpen
                  ? 'border-[#F97316] bg-[#FFF7ED] dark:bg-orange-500/20'
                  : 'border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#F97316]'
              }`}
            >
              <span
                className="w-full h-4 rounded-md border border-black/15 block"
                style={{ background: liveGradientCss }}
              />
              <span className="text-[9px] font-extrabold text-[#0F1E36] dark:text-slate-200 flex items-center gap-1 leading-none">
                <SlidersHorizontal className="w-2.5 h-2.5 text-[#EA580C]" />
                <span>{fillPopoverOpen ? 'Close' : 'Gradient'}</span>
              </span>
            </button>
          )}
        </div>
      )}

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
                title={
                  isGradientFillActive
                    ? `Set Color ${activeGradientStop} to ${swatch.name}`
                    : swatch.name
                }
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
            } ${showNoFill && !isGradientFillActive ? '' : 'col-span-2'}`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs"
              style={{
                backgroundColor:
                  activeSwatchColor === 'transparent' ? '#FFFFFF' : activeSwatchColor,
              }}
            />
            <input
              type="color"
              value={activeSwatchColor === 'transparent' ? '#F97316' : activeSwatchColor}
              onChange={(e) => onSelectColor(e.target.value)}
              className="sr-only"
            />
          </label>

          {/* Optional "No Fill" Swatch when Fill (Solid) or Shapes is active */}
          {showNoFill && !isGradientFillActive && (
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
          <div
            onClick={
              isGradientFillActive ? () => onToggleFillPopover?.(!fillPopoverOpen) : undefined
            }
            className={`w-11 h-11 rounded-full bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 flex items-center justify-center shadow-inner ${
              isGradientFillActive ? 'cursor-pointer hover:border-[#F97316]' : ''
            }`}
          >
            <span
              className="rounded-full border border-black/15 transition-all duration-75"
              style={{
                width: `${isGradientFillActive ? 30 : previewDotPx}px`,
                height: `${isGradientFillActive ? 30 : previewDotPx}px`,
                background: isGradientFillActive
                  ? liveGradientCss
                  : isRainbowActive
                  ? 'linear-gradient(135deg, #EF4444, #FACC15, #22C55E, #3B82F6, #A855F7)'
                  : color === 'transparent'
                  ? '#FFFFFF'
                  : color,
              }}
            />
          </div>
          <span className="text-[11px] font-extrabold tabular-nums text-[#475569] dark:text-slate-300">
            {isGradientFillActive ? 'Grad' : `${clampedSize}px`}
          </span>
        </div>
      </div>
    </aside>
  );
};
