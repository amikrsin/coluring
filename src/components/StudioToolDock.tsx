import React from 'react';
import {
  ArrowLeft,
  Brush,
  Check,
  ChevronDown,
  Eraser,
  Heart,
  Highlighter,
  MousePointer2,
  PaintBucket,
  Pencil,
  Pipette,
  Rainbow,
  Scissors,
  Shapes,
  Smile,
  Sparkles,
  SprayCan,
  Stamp,
  Star,
  Sun,
  Type,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { BrushStyle } from '../utils/brush-engine';
import { VectorLineStyle, VectorShapeKind } from '../utils/worksheet-vectors';
import { ShapeIcon } from './ShapeIcons';
import { HorizontalScrollTape } from './HorizontalScrollTape';

export type StudioStampTool =
  | 'stamp-heart'
  | 'stamp-star'
  | 'stamp-smiley'
  | 'stamp-sun'
  | 'stamp-check'
  | 'stamp-cross';

export interface StudioShapeGroup {
  title: string;
  cols: string;
  kinds: VectorShapeKind[];
}

interface StudioToolDockProps {
  activeTool: string;
  brushStyle: BrushStyle;
  lineStyle: VectorLineStyle;
  isShapeActive: boolean;
  isStampActive: boolean;
  openSubFlyout: 'shapes' | 'stamps' | null;
  vectorCount: number;
  shapeGroups: StudioShapeGroup[];
  shapeLabels: Record<VectorShapeKind, string>;
  variant?: 'desktop' | 'mobile';
  onSelectBrushStyle: (style: BrushStyle) => void;
  onSelectTool: (tool: string) => void;
  onToggleSubFlyout: (panel: 'shapes' | 'stamps' | null) => void;
  onLineStyleChange: (style: VectorLineStyle) => void;
  onCollapse?: () => void;
}

const STAMP_OPTIONS: Array<{
  id: StudioStampTool;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'stamp-heart', label: 'Heart', Icon: Heart },
  { id: 'stamp-star', label: 'Star', Icon: Star },
  { id: 'stamp-smiley', label: 'Smiley', Icon: Smile },
  { id: 'stamp-sun', label: 'Sun', Icon: Sun },
  { id: 'stamp-check', label: 'Check', Icon: Check },
  { id: 'stamp-cross', label: 'Cross', Icon: X },
];

export const StudioToolDock: React.FC<StudioToolDockProps> = ({
  activeTool,
  brushStyle,
  lineStyle,
  isShapeActive,
  isStampActive,
  openSubFlyout,
  shapeGroups,
  shapeLabels,
  variant = 'desktop',
  onSelectBrushStyle,
  onSelectTool,
  onToggleSubFlyout,
  onLineStyleChange,
  onCollapse,
}) => {
  const isBrushActive = (style: BrushStyle) =>
    activeTool === 'brush' && brushStyle === style;

  const toolCards: Array<{
    key: string;
    label: string;
    active: boolean;
    Icon: React.ComponentType<{ className?: string }>;
    iconClass?: string;
    hasFlyout?: boolean;
    onClick: () => void;
  }> = [
    // Row 1: Fill (top priority), Eraser
    {
      key: 'bucket',
      label: 'Fill',
      active: activeTool === 'bucket',
      Icon: PaintBucket,
      onClick: () => onSelectTool('bucket'),
    },
    {
      key: 'eraser',
      label: 'Eraser',
      active: activeTool === 'eraser',
      Icon: Eraser,
      onClick: () => onSelectTool('eraser'),
    },
    // Row 2: Pencil, Crayon
    {
      key: 'pencil',
      label: 'Pencil',
      active: isBrushActive('pencil'),
      Icon: Pencil,
      onClick: () => onSelectBrushStyle('pencil'),
    },
    {
      key: 'crayon',
      label: 'Crayon',
      active: isBrushActive('crayon'),
      Icon: Wand2,
      onClick: () => onSelectBrushStyle('crayon'),
    },
    // Row 3: Marker, Brush
    {
      key: 'marker',
      label: 'Marker',
      active: isBrushActive('marker'),
      Icon: Highlighter,
      onClick: () => onSelectBrushStyle('marker'),
    },
    {
      key: 'brush',
      label: 'Brush',
      active: isBrushActive('soft'),
      Icon: Brush,
      onClick: () => onSelectBrushStyle('soft'),
    },
    // Row 4: Rainbow, Glitter
    {
      key: 'rainbow',
      label: 'Rainbow',
      active: isBrushActive('rainbow'),
      Icon: Rainbow,
      iconClass: 'text-[#EC4899]',
      onClick: () => onSelectBrushStyle('rainbow'),
    },
    {
      key: 'glitter',
      label: 'Glitter',
      active: isBrushActive('glitter'),
      Icon: Sparkles,
      iconClass: 'text-[#F59E0B]',
      onClick: () => onSelectBrushStyle('glitter'),
    },
    // Row 5: Spray, Neon
    {
      key: 'spray',
      label: 'Spray',
      active: isBrushActive('spray'),
      Icon: SprayCan,
      onClick: () => onSelectBrushStyle('spray'),
    },
    {
      key: 'neon',
      label: 'Neon',
      active: isBrushActive('neon'),
      Icon: Zap,
      iconClass: 'text-[#8B5CF6]',
      onClick: () => onSelectBrushStyle('neon'),
    },
    // Row 6: Shapes, Stamps
    {
      key: 'shapes',
      label: 'Shapes',
      active: isShapeActive || openSubFlyout === 'shapes',
      Icon: Shapes,
      hasFlyout: true,
      onClick: () =>
        onToggleSubFlyout(openSubFlyout === 'shapes' ? null : 'shapes'),
    },
    {
      key: 'stamps',
      label: 'Stamps',
      active: isStampActive || openSubFlyout === 'stamps',
      Icon: Stamp,
      hasFlyout: true,
      onClick: () =>
        onToggleSubFlyout(openSubFlyout === 'stamps' ? null : 'stamps'),
    },
    // Row 7: Text, Picker
    {
      key: 'text',
      label: 'Text',
      active: activeTool === 'text',
      Icon: Type,
      onClick: () => onSelectTool('text'),
    },
    {
      key: 'picker',
      label: 'Picker',
      active: activeTool === 'picker',
      Icon: Pipette,
      onClick: () => onSelectTool('picker'),
    },
  ];

  const renderShapesContent = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
          Shapes &amp; Lines
        </span>
        <button
          type="button"
          onClick={() => onToggleSubFlyout(null)}
          aria-label="Close shapes menu"
          className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Select & Trim + Line Style */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            onSelectTool('select');
            onToggleSubFlyout(null);
          }}
          className={`flex-1 h-8 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
            activeTool === 'select'
              ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
              : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <MousePointer2 className="w-3.5 h-3.5" />
          <span>Move</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onSelectTool('trim');
            onToggleSubFlyout(null);
          }}
          className={`flex-1 h-8 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
            activeTool === 'trim'
              ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
              : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <Scissors className="w-3.5 h-3.5" />
          <span>Trim</span>
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-slate-800/80">
        {(['solid', 'dashed', 'dotted'] as VectorLineStyle[]).map((style) => (
          <button
            key={style}
            type="button"
            onClick={() => onLineStyleChange(style)}
            className={`flex-1 h-7 rounded-md text-[11px] font-bold capitalize transition-colors cursor-pointer ${
              lineStyle === style
                ? 'bg-white dark:bg-slate-700 text-[#EA580C] dark:text-orange-300 shadow-xs'
                : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F1E36] dark:hover:text-white'
            }`}
          >
            {style}
          </button>
        ))}
      </div>

      <div className="space-y-2.5 max-h-[52vh] overflow-y-auto pr-0.5">
        {shapeGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              {group.title}
            </div>
            <div className={`grid ${group.cols} gap-1`}>
              {group.kinds.map((kind) => {
                const isSelected = activeTool === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    title={shapeLabels[kind]}
                    aria-label={shapeLabels[kind]}
                    onClick={() => {
                      onSelectTool(kind);
                      onToggleSubFlyout(null);
                    }}
                    className={`h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                        : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#F97316]/60 hover:bg-[#FFF7ED]/50'
                    }`}
                  >
                    <ShapeIcon kind={kind} className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStampsContent = () => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white tracking-tight">
          Fun Stamps
        </span>
        <button
          type="button"
          onClick={() => onToggleSubFlyout(null)}
          aria-label="Close stamps menu"
          className="w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {STAMP_OPTIONS.map(({ id, label, Icon }) => {
          const active = activeTool === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectTool(id);
                onToggleSubFlyout(null);
              }}
              className={`h-14 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                active
                  ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                  : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#F97316]/60 hover:bg-[#FFF7ED]/40'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-bold leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  if (variant === 'mobile') {
    const allShapes = shapeGroups.flatMap((g) => g.kinds);
    const cycleLineStyle = () => {
      const order: VectorLineStyle[] = ['solid', 'dashed', 'dotted'];
      const next = order[(order.indexOf(lineStyle) + 1) % order.length];
      onLineStyleChange(next);
    };

    return (
      <div
        data-studio-ui="true"
        className="w-full max-w-full min-w-0 overflow-hidden select-none flex items-center gap-1.5 px-2 py-1.5 bg-white dark:bg-[#111C2D]"
      >
        {/* Pinned Left-Edge "Move" + "Fill" Buttons — Always Visible Without Scrolling */}
        <div className="flex items-center gap-1 pr-1.5 border-r border-[#E2E8F0] dark:border-slate-800 shrink-0">
          <button
            type="button"
            aria-pressed={activeTool === 'select'}
            title="Select / Move (V)"
            onClick={() => {
              onToggleSubFlyout(null);
              onSelectTool('select');
            }}
            className={`w-[46px] h-[48px] px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 shrink-0 transition-colors cursor-pointer ${
              activeTool === 'select'
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                : 'border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100'
            }`}
          >
            <MousePointer2
              className={`w-4 h-4 shrink-0 ${
                activeTool === 'select' ? 'text-[#EA580C] dark:text-orange-300' : ''
              }`}
            />
            <span className="text-[10px] font-extrabold leading-none">Move</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTool === 'bucket'}
            title="Fill (Paint Bucket)"
            onClick={() => {
              onToggleSubFlyout(null);
              onSelectTool('bucket');
            }}
            className={`w-[46px] h-[48px] px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 shrink-0 transition-colors cursor-pointer ${
              activeTool === 'bucket'
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                : 'border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100'
            }`}
          >
            <PaintBucket
              className={`w-4 h-4 shrink-0 ${
                activeTool === 'bucket' ? 'text-[#EA580C] dark:text-orange-300' : ''
              }`}
            />
            <span className="text-[10px] font-extrabold leading-none">Fill</span>
          </button>
        </div>

        {/* Single-Row Horizontal Scrollable Tape (Tools, Shapes, or Stamps) */}
        {openSubFlyout === 'shapes' ? (
          <HorizontalScrollTape
            resetKey="shapes"
            ariaLabel="Shapes and lines"
            contentClassName="gap-1.5"
          >
            <button
              type="button"
              onClick={() => onToggleSubFlyout(null)}
              aria-label="Back to all tools"
              className="w-[46px] h-[48px] rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-[10px] font-bold leading-none">Back</span>
            </button>

            <button
              type="button"
              onClick={cycleLineStyle}
              title="Tap to switch line style"
              className="h-[48px] px-2.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F97316]">
                Line
              </span>
              <span className="text-[10px] font-bold capitalize leading-none">
                {lineStyle}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={activeTool === 'trim'}
              onClick={() => onSelectTool('trim')}
              className={`w-[50px] h-[48px] rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer ${
                activeTool === 'trim'
                  ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                  : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200'
              }`}
            >
              <Scissors className="w-4 h-4" />
              <span className="text-[10px] font-bold leading-none">Trim</span>
            </button>

            {allShapes.map((kind) => {
              const selected = activeTool === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  aria-label={shapeLabels[kind]}
                  title={shapeLabels[kind]}
                  onClick={() => onSelectTool(kind)}
                  className={`w-[48px] h-[48px] rounded-xl border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                      : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200'
                  }`}
                >
                  <ShapeIcon kind={kind} className="w-5 h-5" />
                </button>
              );
            })}
          </HorizontalScrollTape>
        ) : openSubFlyout === 'stamps' ? (
          <HorizontalScrollTape
            resetKey="stamps"
            ariaLabel="Fun stamps"
            contentClassName="gap-1.5"
          >
            <button
              type="button"
              onClick={() => onToggleSubFlyout(null)}
              aria-label="Back to all tools"
              className="w-[46px] h-[48px] rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-[10px] font-bold leading-none">Back</span>
            </button>

            {STAMP_OPTIONS.map(({ id, label, Icon }) => {
              const active = activeTool === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectTool(id)}
                  className={`w-[58px] h-[48px] rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                      : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold leading-none">{label}</span>
                </button>
              );
            })}
          </HorizontalScrollTape>
        ) : (
          <HorizontalScrollTape
            resetKey="tools"
            ariaLabel="Drawing tools"
            contentClassName="gap-1.5"
          >
            {toolCards
              .filter((item) => item.key !== 'bucket')
              .map((item) => {
                const Icon = item.Icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={item.active}
                    onClick={item.onClick}
                    className={`w-[56px] h-[48px] px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 shrink-0 transition-colors cursor-pointer ${
                      item.active
                        ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                        : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/90 text-[#334155] dark:text-slate-200'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.active ? 'text-[#EA580C] dark:text-orange-300' : item.iconClass || ''
                      }`}
                    />
                    <span className="text-[10px] font-bold leading-none truncate max-w-full">
                      {item.label}
                    </span>
                  </button>
                );
              })}
          </HorizontalScrollTape>
        )}

        {/* Compact Collapse/Hide Chevron */}
        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Hide tools bar"
            title="Minimize strip"
            className="w-8 h-[48px] rounded-xl bg-[#F1F5F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <aside
      data-studio-ui="true"
      aria-label="Drawing Tools"
      className="relative hidden md:flex flex-col w-[152px] xl:w-[164px] shrink-0 bg-white dark:bg-[#111C2D] border-r border-[#D8E2DF] dark:border-slate-800 select-none z-20"
    >
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
        {/* Prominent Always-Visible Select / Move Tool at the Very Top */}
        <button
          type="button"
          aria-pressed={activeTool === 'select'}
          onClick={() => {
            onToggleSubFlyout(null);
            onSelectTool('select');
          }}
          title="Select, move, resize, or rotate shapes, text & stamps (V / Esc)"
          className={`w-full h-10 px-2.5 rounded-xl border-2 flex items-center justify-between gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
            activeTool === 'select'
              ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
              : 'border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 text-[#0F1E36] dark:text-slate-100 hover:border-[#FDBA74] hover:bg-[#FFF7ED]/50 dark:hover:bg-slate-800'
          }`}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <MousePointer2
              className={`w-4 h-4 shrink-0 ${
                activeTool === 'select' ? 'text-[#EA580C] dark:text-orange-300' : ''
              }`}
            />
            <span className="truncate">Select / Move</span>
          </span>
          <kbd className="text-[10px] font-mono font-semibold opacity-60 shrink-0">V</kbd>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          {toolCards.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={item.active}
                title={item.label}
                onClick={item.onClick}
                className={`relative h-[58px] xl:h-[62px] px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  item.active
                    ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                    : 'border-[#E2E8F0] dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-800/70 text-[#334155] dark:text-slate-200 hover:border-[#FDBA74] hover:bg-[#FFF7ED]/50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon
                  className={`w-[19px] h-[19px] shrink-0 ${
                    item.active ? 'text-[#EA580C] dark:text-orange-300' : item.iconClass || ''
                  }`}
                />
                <span className="text-[11px] font-bold leading-none tracking-tight">
                  {item.label}
                </span>
                {item.hasFlyout && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full ${
                      item.active ? 'bg-[#F97316]' : 'bg-[#CBD5E1] dark:bg-slate-600'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Non-overlapping side flyout ONLY when Shapes or Stamps is clicked */}
      {openSubFlyout === 'shapes' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute left-[calc(100%+10px)] top-3 w-[272px] p-3.5 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl z-30"
        >
          {renderShapesContent()}
        </div>
      )}

      {openSubFlyout === 'stamps' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 w-[212px] p-3.5 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl z-30"
        >
          {renderStampsContent()}
        </div>
      )}
    </aside>
  );
};
