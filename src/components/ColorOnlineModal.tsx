import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  X,
  PaintBucket,
  Brush,
  Eraser,
  Hand,
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Printer,
  ShieldCheck,
  FileDown,
  Upload,
  ChevronLeft,
  ChevronRight,
  MousePointer2,
  Type,
  Check,
  Star,
  Trash2,
  Highlighter,
  SlidersHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  MoreHorizontal,
  Scissors,
  Combine,
  Ungroup,
  Copy,
  FilePlus2,
  Lock,
  Unlock,
  Sparkles,
  Info,
} from 'lucide-react';
import { ColoringSheet, Locale, PaperSize } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import {
  buildEnclosedRegionMaskCanvas,
  buildInkMask,
  reapplyInkLines,
  scanlineFloodFillWithLocks,
} from '../utils/flood-fill';
import {
  BRUSH_SIZE_PRESETS,
  BrushStyle,
  PALETTE_PRESETS,
  PalettePresetId,
  buildInkOverlayCanvas,
  drawTexturedBrushDab,
  drawTexturedBrushSegment,
} from '../utils/brush-engine';
import { renderPdfPageToCanvas } from '../utils/pdf-canvas';
import {
  createBrandedCanvasImageDataUrl,
  downloadBrandedPdf,
  downloadCanvasAsBrandedPdf,
} from '../utils/print-brand';
import {
  Point2D,
  SnapGuideLines,
  TransformHandleId,
  VectorLineStyle,
  VectorShapeKind,
  VectorStampKind,
  WorksheetVectorObject,
  WorldBounds,
  applyTrimStrokeToObjects,
  buildVectorBarrierMask,
  buildVectorRegionMaskCanvas,
  cloneVectorObject,
  cloneVectorObjects,
  computeSnapAdjustment,
  constrainShapeEndPoint,
  createCurveVectorObject,
  createPolygonVectorObject,
  createShapeFromDrag,
  createStampVectorObject,
  createTextVectorObject,
  drawMarqueeSelectionBox,
  drawMultiSelectionOverlay,
  drawSnapGuides,
  drawTrimCursor,
  drawWorksheetVectorObject,
  duplicateVectorObjects,
  fillVectorAtPoint,
  findTopmostVectorAt,
  findVectorsInRect,
  getCombinedWorldBounds,
  getFloatingActionsAnchor,
  getVectorLineDash,
  hitTestSelectionHandle,
  isClosedFillableObject,
  measureTextDimensions,
  mergeVectorObjects,
  resizeVectorObject,
  rotateVectorObject,
  unmergeVectorObjects,
} from '../utils/worksheet-vectors';
import { AdSlot } from './AdSlot';
import { StudioPagesPanel } from './StudioPagesPanel';
import { ShapeIcon } from './ShapeIcons';
import { ADSENSE_CLIENT_ID, resolveAdUnitSlotId } from '../config/adsense';

type ToolMode =
  | 'bucket'
  | 'brush'
  | 'highlighter'
  | 'eraser'
  | 'select'
  | 'trim'
  | VectorShapeKind
  | 'text'
  | 'stamp-check'
  | 'stamp-cross'
  | 'stamp-star'
  | 'pan';

type ColoringTool = 'bucket' | 'brush' | 'highlighter' | 'eraser';
type WorksheetTool =
  | 'trim'
  | VectorShapeKind
  | 'text'
  | 'stamp-check'
  | 'stamp-cross'
  | 'stamp-star';
type LineStyle = VectorLineStyle;
type FlyoutPanel = 'coloring' | 'lines' | 'color' | 'settings' | 'view' | 'file' | null;

interface HistoryEntry {
  imageData: ImageData;
  vectors: WorksheetVectorObject[];
}

interface TextDraftState {
  x: number;
  y: number;
  value: string;
  editingId: string | null;
}

type ActiveTransformState =
  | {
      mode: 'move';
      startPt: Point2D;
      items: Array<{ id: string; orig: WorksheetVectorObject }>;
      origBounds: WorldBounds;
      moved: boolean;
    }
  | {
      mode: 'resize';
      id: string;
      handle: Exclude<TransformHandleId, 'rotate'>;
      orig: WorksheetVectorObject;
      moved: boolean;
    }
  | {
      mode: 'rotate';
      id: string;
      orig: WorksheetVectorObject;
      moved: boolean;
    };

const BRUSH_STYLE_OPTIONS: {
  id: BrushStyle;
  label: string;
  desc: string;
}[] = [
  { id: 'soft', label: 'Soft Brush', desc: 'Smooth stroke' },
  { id: 'crayon', label: 'Crayon', desc: 'Wax grain' },
  { id: 'marker', label: 'Marker', desc: 'Blend ink' },
  { id: 'pencil', label: 'Pencil', desc: 'Fine sketch' },
];

const MAX_HISTORY = 30;
const DEFAULT_CANVAS_W = 800;
const DEFAULT_CANVAS_H = 1000;

interface ShapeMeta {
  label: string;
  hint: string;
}

const SHAPE_META: Record<VectorShapeKind, ShapeMeta> = {
  line: {
    label: 'Straight Line',
    hint: 'Drag a straight line for mapping or tracing (hold Shift to snap 45°/90°).',
  },
  curve: {
    label: 'Curve',
    hint: 'Step 1: Drag a line (Shift snaps 45°). Step 2: Drag anywhere to bend the curve into an arc.',
  },
  arrow: {
    label: 'Mapping Arrow',
    hint: 'Drag to draw a directional line arrow for labeling and matching (Shift snaps 45°).',
  },
  circle: {
    label: 'Oval / Circle',
    hint: 'Drag to draw an oval or circle (hold Shift for a perfect circle).',
  },
  'half-circle': {
    label: 'Half Circle',
    hint: 'Drag to draw a semicircle arch for tracing or number-line jumps (Shift snaps horizontal/vertical).',
  },
  rectangle: {
    label: 'Rectangle',
    hint: 'Drag freely to draw a rectangle (hold Shift for a perfect square).',
  },
  'rounded-rectangle': {
    label: 'Rounded Rectangle',
    hint: 'Drag to draw a soft rounded box (hold Shift for a rounded square).',
  },
  polygon: {
    label: 'Polygon',
    hint: 'Click to place each corner (Shift snaps 45°). Click the start dot, double-click, or press Enter to close.',
  },
  triangle: {
    label: 'Equilateral Triangle',
    hint: 'Drag to draw a triangle (hold Shift for equal width and height).',
  },
  'right-triangle': {
    label: 'Right Triangle',
    hint: 'Drag to draw a right-angled triangle (hold Shift for equal legs).',
  },
  diamond: {
    label: 'Diamond',
    hint: 'Drag to draw a diamond / rhombus (hold Shift for 1:1 symmetry).',
  },
  pentagon: {
    label: 'Pentagon',
    hint: 'Drag to draw a 5-sided pentagon (hold Shift for regular proportions).',
  },
  hexagon: {
    label: 'Hexagon',
    hint: 'Drag to draw a 6-sided hexagon (hold Shift for regular proportions).',
  },
  'arrow-right': {
    label: 'Right Arrow',
    hint: 'Drag to draw a block Right Arrow (hold Shift for 1:1 proportions).',
  },
  'arrow-left': {
    label: 'Left Arrow',
    hint: 'Drag to draw a block Left Arrow (hold Shift for 1:1 proportions).',
  },
  'arrow-up': {
    label: 'Up Arrow',
    hint: 'Drag to draw a block Up Arrow (hold Shift for 1:1 proportions).',
  },
  'arrow-down': {
    label: 'Down Arrow',
    hint: 'Drag to draw a block Down Arrow (hold Shift for 1:1 proportions).',
  },
  'star-4': {
    label: '4-Point Star',
    hint: 'Drag to draw a 4-point sparkle star (hold Shift for 1:1 proportions).',
  },
  'star-5': {
    label: '5-Point Star',
    hint: 'Drag to draw a classic 5-point star (hold Shift for 1:1 proportions).',
  },
  'star-6': {
    label: '6-Point Star',
    hint: 'Drag to draw a 6-point star (hold Shift for 1:1 proportions).',
  },
  'callout-rect': {
    label: 'Rounded Rectangular Callout',
    hint: 'Drag to draw a speech box callout (hold Shift for 1:1 proportions).',
  },
  'callout-oval': {
    label: 'Oval Callout',
    hint: 'Drag to draw an oval speech bubble (hold Shift for 1:1 proportions).',
  },
  'callout-cloud': {
    label: 'Cloud Callout',
    hint: 'Drag to draw a thought cloud bubble (hold Shift for 1:1 proportions).',
  },
  heart: {
    label: 'Heart',
    hint: 'Drag to draw a heart shape (hold Shift for balanced 1:1 proportions).',
  },
  lightning: {
    label: 'Lightning Bolt',
    hint: 'Drag to draw a lightning bolt (hold Shift for 1:1 proportions).',
  },
};

const SHAPE_GROUPS: Array<{ title: string; cols: string; kinds: VectorShapeKind[] }> = [
  {
    title: 'Basic & Lines',
    cols: 'grid-cols-4',
    kinds: [
      'line',
      'curve',
      'circle',
      'rectangle',
      'rounded-rectangle',
      'polygon',
      'half-circle',
      'arrow',
    ],
  },
  {
    title: 'Triangles & Polygons',
    cols: 'grid-cols-5',
    kinds: ['triangle', 'right-triangle', 'diamond', 'pentagon', 'hexagon'],
  },
  {
    title: 'Arrows',
    cols: 'grid-cols-4',
    kinds: ['arrow-right', 'arrow-left', 'arrow-up', 'arrow-down'],
  },
  {
    title: 'Stars',
    cols: 'grid-cols-3',
    kinds: ['star-4', 'star-5', 'star-6'],
  },
  {
    title: 'Callouts & Icons',
    cols: 'grid-cols-5',
    kinds: ['callout-rect', 'callout-oval', 'callout-cloud', 'heart', 'lightning'],
  },
];

interface ColorOnlineModalProps {
  sheet: ColoringSheet;
  availableSheets?: ColoringSheet[];
  locale: Locale;
  t: TranslationDictionary;
  paperSize: PaperSize;
  onClose: () => void;
  onUploadFile?: (file: File) => void;
  onNewBlankPage?: () => void;
  onSelectSheet?: (sheet: ColoringSheet) => void;
}

function isVectorShapeTool(mode: ToolMode): mode is VectorShapeKind {
  return mode in SHAPE_META;
}

function getStampKindFromTool(mode: ToolMode): VectorStampKind | null {
  if (mode === 'stamp-check') return 'check';
  if (mode === 'stamp-cross') return 'cross';
  if (mode === 'stamp-star') return 'star';
  return null;
}

function isWorksheetTool(mode: ToolMode): mode is WorksheetTool {
  return (
    mode === 'trim' ||
    mode === 'text' ||
    isVectorShapeTool(mode) ||
    getStampKindFromTool(mode) !== null
  );
}

function updateVectorStyleDeep(
  obj: WorksheetVectorObject,
  patch: Partial<Pick<WorksheetVectorObject, 'color' | 'lineStyle' | 'strokeWidth' | 'fillLocked'>> & {
    clearFill?: boolean;
  }
): WorksheetVectorObject {
  const next: WorksheetVectorObject = { ...obj };
  if (patch.color !== undefined) next.color = patch.color;
  if (patch.fillLocked !== undefined) {
    next.fillLocked = patch.fillLocked;
  }
  if (patch.clearFill && !next.fillLocked) {
    delete next.fill;
  }
  if (patch.lineStyle !== undefined && obj.kind !== 'text' && obj.kind !== 'stamp') {
    next.lineStyle = patch.lineStyle;
  }
  if (patch.strokeWidth !== undefined && obj.kind !== 'text' && obj.kind !== 'stamp') {
    next.strokeWidth = patch.strokeWidth;
    if (obj.kind === 'line' || obj.kind === 'arrow') {
      next.height = Math.max(24, patch.strokeWidth * 2.4);
    }
  }
  if (obj.children) {
    next.children = obj.children.map((c) => updateVectorStyleDeep(c, patch));
  }
  return next;
}

const CornerFlyoutMark: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 6 6"
    aria-hidden="true"
    className={`w-1.5 h-1.5 absolute bottom-1 right-1 pointer-events-none ${
      active ? 'text-white/90' : 'text-slate-400'
    }`}
  >
    <polygon points="6,0 6,6 0,6" fill="currentColor" />
  </svg>
);

export const ColorOnlineModal: React.FC<ColorOnlineModalProps> = ({
  sheet,
  availableSheets = [],
  locale,
  t,
  paperSize,
  onClose,
  onUploadFile,
  onNewBlankPage,
  onSelectSheet,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const baseImageRef = useRef<ImageData | null>(null);
  const inkMaskRef = useRef<Uint8Array | null>(null);
  const historyRef = useRef<HistoryEntry[]>([]);
  const historyIndexRef = useRef<number>(-1);

  // Blank white drawing canvas state, right-side Coloring Pages panel & unsaved switch confirmation
  const [localBlankMode, setLocalBlankMode] = useState<boolean>(Boolean(sheet.isBlankCanvas));
  const [blankNonce, setBlankNonce] = useState<number>(0);
  const [pendingSwitch, setPendingSwitch] = useState<
    { kind: 'blank' } | { kind: 'sheet'; sheet: ColoringSheet } | null
  >(null);
  const [pagesPanelOpen, setPagesPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Snapshot captured at pointerdown for textured/clipped brush, highlighter & pinch-cancel
  const strokeBaseRef = useRef<ImageData | null>(null);
  const strokePointsRef = useRef<{ x: number; y: number }[]>([]);
  const inkOverlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokeBaseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushStrokeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushClipMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushClippedScratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSolidColorRef = useRef<string>('#E63946');

  // Editable vector layer state (shapes, arrows, groups, text labels, quick stamps, trim masks)
  const [canvasDims, setCanvasDims] = useState<{ w: number; h: number }>({
    w: DEFAULT_CANVAS_W,
    h: DEFAULT_CANVAS_H,
  });
  const [vectorObjects, setVectorObjects] = useState<WorksheetVectorObject[]>([]);
  const vectorObjectsRef = useRef<WorksheetVectorObject[]>([]);
  const draftVectorRef = useRef<WorksheetVectorObject | null>(null);
  const curveDraftRef = useRef<{
    phase: 'drag-line' | 'bend';
    p0: Point2D;
    p1: Point2D;
    ctrl: Point2D;
  } | null>(null);
  const polygonDraftRef = useRef<{
    vertices: Point2D[];
    cursor: Point2D;
  } | null>(null);
  const [activeDraftBanner, setActiveDraftBanner] = useState<'curve-bend' | 'polygon' | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedIdsRef = useRef<string[]>([]);
  const [multiSelectMode, setMultiSelectMode] = useState<boolean>(false);
  const [isTransforming, setIsTransforming] = useState<boolean>(false);
  const activeTransformRef = useRef<ActiveTransformState | null>(null);
  const marqueeRef = useRef<{
    start: Point2D;
    current: Point2D;
    additive: boolean;
    baseIds: string[];
  } | null>(null);
  const snapGuidesRef = useRef<SnapGuideLines | null>(null);
  const trimCursorRef = useRef<Point2D | null>(null);
  const trimBaseObjectsRef = useRef<WorksheetVectorObject[] | null>(null);
  const trimPointsRef = useRef<Point2D[]>([]);
  const trimTouchedRef = useRef<boolean>(false);
  const [textDraft, setTextDraft] = useState<TextDraftState | null>(null);
  const [textSize, setTextSize] = useState<number>(32);
  const [selectCursor, setSelectCursor] = useState<
    'default' | 'move' | 'nwse-resize' | 'nesw-resize' | 'grab' | 'grabbing'
  >('default');

  // Active tool & Photoshop-style left rail toggle boxes
  const [tool, setTool] = useState<ToolMode>(sheet.isBlankCanvas ? 'brush' : 'bucket');
  const [lastColoringTool, setLastColoringTool] = useState<ColoringTool>(
    sheet.isBlankCanvas ? 'brush' : 'bucket'
  );
  const [lastLineTool, setLastLineTool] = useState<WorksheetTool>('line');
  const [railExpanded, setRailExpanded] = useState<boolean>(true);
  const [openFlyout, setOpenFlyout] = useState<FlyoutPanel>(null);

  const [brushStyle, setBrushStyle] = useState<BrushStyle>('soft');
  const [stayInsideLines, setStayInsideLines] = useState<boolean>(false);
  const [activePalette, setActivePalette] = useState<PalettePresetId>('brights');
  const [lineStyle, setLineStyle] = useState<LineStyle>('solid');
  const [color, setColor] = useState<string>('#E63946');
  const [recentColors, setRecentColors] = useState<string[]>([
    '#E63946',
    '#FFB703',
    '#2A9D8F',
    '#2563EB',
    '#7C3AED',
    '#F472B6',
  ]);
  const [brushSize, setBrushSize] = useState<number>(12);
  const [tolerance, setTolerance] = useState<number>(48);
  const [protectLines, setProtectLines] = useState<boolean>(true);
  // Background Lock (ON by default so accidental clicks on outside white space don't flood the page),
  // Colour Locking (protect already-colored regions), and Shape Fill Locking (protect drawn shapes).
  const [lockBackground, setLockBackground] = useState<boolean>(true);
  const [lockColoredAreas, setLockColoredAreas] = useState<boolean>(false);
  const [lockShapeFills, setLockShapeFills] = useState<boolean>(false);
  const [lockNotice, setLockNotice] = useState<{
    kind: 'background' | 'color' | 'shape-global' | 'shape-item' | 'info';
    message: string;
    objectId?: string;
  } | null>(null);
  const lockNoticeTimerRef = useRef<number | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);
  const [pdfPage, setPdfPage] = useState<number>(1);
  const [pdfTotalPages, setPdfTotalPages] = useState<number>(1);
  const [detectedInkPct, setDetectedInkPct] = useState<number | null>(null);

  const isDrawingRef = useRef<boolean>(false);
  const isPanningRef = useRef<boolean>(false);
  const startPtRef = useRef<{ x: number; y: number } | null>(null);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const panStartRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);

  // Two-finger pinch-to-zoom & pan tracking for mobile touch ergonomics
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    zoom: number;
    panX: number;
    panY: number;
  } | null>(null);
  const wasPinchingRef = useRef<boolean>(false);

  const isBlankCanvas = localBlankMode || Boolean(sheet.isBlankCanvas);
  const blankPaperSize = isBlankCanvas ? paperSize : null;
  const title = isBlankCanvas ? 'Blank Drawing Canvas' : getText(sheet.title, locale);
  const effectiveStrokeColor = color === 'transparent' ? lastSolidColorRef.current : color;

  const ensureOffscreenCanvas = (
    ref: React.MutableRefObject<HTMLCanvasElement | null>,
    w: number,
    h: number
  ): HTMLCanvasElement => {
    let el = ref.current;
    if (!el) {
      el = document.createElement('canvas');
      ref.current = el;
    }
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    return el;
  };

  const compositeActiveBrushStroke = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const baseCanvas = strokeBaseCanvasRef.current;
      const strokeCanvas = brushStrokeCanvasRef.current;
      if (!baseCanvas || !strokeCanvas) return;

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, baseCanvas.width, baseCanvas.height);
      ctx.drawImage(baseCanvas, 0, 0);

      let strokeSource: HTMLCanvasElement = strokeCanvas;
      const clipMask = brushClipMaskCanvasRef.current;
      if (clipMask) {
        const scratch = ensureOffscreenCanvas(
          brushClippedScratchCanvasRef,
          baseCanvas.width,
          baseCanvas.height
        );
        const sCtx = scratch.getContext('2d');
        if (sCtx) {
          sCtx.clearRect(0, 0, scratch.width, scratch.height);
          sCtx.globalCompositeOperation = 'source-over';
          sCtx.drawImage(strokeCanvas, 0, 0);
          sCtx.globalCompositeOperation = 'destination-in';
          sCtx.drawImage(clipMask, 0, 0);
          sCtx.globalCompositeOperation = 'source-over';
          strokeSource = scratch;
        }
      }

      if (brushStyle === 'marker') {
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.44;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(strokeSource, 0, 0);

      // Keep crisp black coloring outlines cleanly on top in real time
      if (protectLines && inkOverlayCanvasRef.current) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.drawImage(inkOverlayCanvasRef.current, 0, 0);
      }
      ctx.restore();
    },
    [brushStyle, protectLines]
  );

  const redrawOverlay = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, overlay.width, overlay.height);

    const items = vectorObjectsRef.current;
    for (let i = 0; i < items.length; i++) {
      drawWorksheetVectorObject(ctx, items[i]);
    }

    if (draftVectorRef.current) {
      drawWorksheetVectorObject(ctx, draftVectorRef.current);
    }

    // Visual bend indicator for Step 2 of MS Paint Curve tool
    if (curveDraftRef.current?.phase === 'bend') {
      const { p0, ctrl, p1 } = curveDraftRef.current;
      const midX = 0.25 * p0.x + 0.5 * ctrl.x + 0.25 * p1.x;
      const midY = 0.25 * p0.y + 0.5 * ctrl.y + 0.25 * p1.y;
      ctx.save();
      ctx.strokeStyle = '#2A9D8F';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(midX, midY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Live preview for click-vertex MS Paint Polygon tool
    if (polygonDraftRef.current && polygonDraftRef.current.vertices.length > 0) {
      const { vertices, cursor } = polygonDraftRef.current;
      const canClose =
        vertices.length >= 3 &&
        Math.hypot(cursor.x - vertices[0].x, cursor.y - vertices[0].y) <= 16;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash(getVectorLineDash(lineStyle, brushSize));
      if (vertices.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(vertices[0].x, vertices[0].y);
        for (let i = 1; i < vertices.length; i++) {
          ctx.lineTo(vertices[i].x, vertices[i].y);
        }
        ctx.stroke();
      }

      // Rubber-band preview segment to cursor (snaps to start vertex when close)
      const targetPt = canClose ? vertices[0] : cursor;
      ctx.globalAlpha = 0.7;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(vertices[vertices.length - 1].x, vertices[vertices.length - 1].y);
      ctx.lineTo(targetPt.x, targetPt.y);
      ctx.stroke();

      // Vertex anchor dots
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
      for (let i = 0; i < vertices.length; i++) {
        const v = vertices[i];
        ctx.fillStyle = i === 0 && canClose ? '#2A9D8F' : '#FFFFFF';
        ctx.strokeStyle = '#2A9D8F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(v.x, v.y, i === 0 && canClose ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    const activeSelIds = selectedIdsRef.current;
    if (activeSelIds.length > 0) {
      const selSet = new Set(activeSelIds);
      const selItems = items.filter((item) => selSet.has(item.id));
      if (selItems.length > 0) {
        drawMultiSelectionOverlay(ctx, selItems);
      }
    }

    if (marqueeRef.current) {
      drawMarqueeSelectionBox(ctx, marqueeRef.current.start, marqueeRef.current.current);
    }

    if (snapGuidesRef.current) {
      drawSnapGuides(ctx, snapGuidesRef.current, overlay.width, overlay.height);
    }

    if (tool === 'trim' && trimCursorRef.current) {
      drawTrimCursor(ctx, trimCursorRef.current, Math.max(5, brushSize * 0.85));
    }
  }, [tool, brushSize, color, lineStyle]);

  useEffect(() => {
    vectorObjectsRef.current = vectorObjects;
    redrawOverlay();
  }, [vectorObjects, canvasDims, redrawOverlay]);

  useEffect(() => {
    selectedIdsRef.current = selectedIds;
    redrawOverlay();
  }, [selectedIds, redrawOverlay]);

  useEffect(() => {
    if (textDraft) {
      // Focus the inline text editor immediately when opened
      requestAnimationFrame(() => {
        textInputRef.current?.focus();
      });
    }
  }, [textDraft]);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  const pushSnapshot = useCallback(
    (imgData: ImageData | null, nextVectors?: WorksheetVectorObject[]) => {
      const currentEntry = historyRef.current[historyIndexRef.current];
      let resolvedImg: ImageData | null = null;
      if (imgData) {
        resolvedImg = new ImageData(
          new Uint8ClampedArray(imgData.data),
          imgData.width,
          imgData.height
        );
      } else if (currentEntry) {
        resolvedImg = currentEntry.imageData;
      } else if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          resolvedImg = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      }
      if (!resolvedImg) return;

      const vectorsToSave = cloneVectorObjects(
        nextVectors !== undefined ? nextVectors : vectorObjectsRef.current
      );
      const nextStack = historyRef.current.slice(0, historyIndexRef.current + 1);
      nextStack.push({ imageData: resolvedImg, vectors: vectorsToSave });
      if (nextStack.length > MAX_HISTORY) {
        nextStack.shift();
      }
      historyRef.current = nextStack;
      historyIndexRef.current = nextStack.length - 1;
      syncHistoryFlags();
    },
    [syncHistoryFlags]
  );

  const commitVectors = useCallback(
    (nextVectors: WorksheetVectorObject[], nextSelectedIds?: string[]) => {
      const cloned = cloneVectorObjects(nextVectors);
      vectorObjectsRef.current = cloned;
      setVectorObjects(cloned);
      if (nextSelectedIds !== undefined) {
        selectedIdsRef.current = nextSelectedIds;
        setSelectedIds(nextSelectedIds);
      }
      pushSnapshot(null, cloned);
    },
    [pushSnapshot]
  );

  const clearInteractiveDrafts = useCallback(() => {
    draftVectorRef.current = null;
    curveDraftRef.current = null;
    polygonDraftRef.current = null;
    isDrawingRef.current = false;
    setActiveDraftBanner(null);
  }, []);

  const commitCurveDraft = useCallback(() => {
    const draft = curveDraftRef.current;
    if (!draft) return;
    const obj = createCurveVectorObject(
      draft.p0,
      draft.ctrl,
      draft.p1,
      effectiveStrokeColor,
      brushSize,
      lineStyle
    );
    clearInteractiveDrafts();
    if (obj) {
      commitVectors([...vectorObjectsRef.current, obj], [obj.id]);
    } else {
      redrawOverlay();
    }
  }, [effectiveStrokeColor, brushSize, lineStyle, clearInteractiveDrafts, commitVectors, redrawOverlay]);

  const commitPolygonDraft = useCallback(() => {
    const draft = polygonDraftRef.current;
    if (!draft || draft.vertices.length < 3) {
      clearInteractiveDrafts();
      redrawOverlay();
      return;
    }
    const obj = createPolygonVectorObject(
      draft.vertices,
      effectiveStrokeColor,
      brushSize,
      lineStyle
    );
    clearInteractiveDrafts();
    if (obj) {
      commitVectors([...vectorObjectsRef.current, obj], [obj.id]);
    } else {
      redrawOverlay();
    }
  }, [effectiveStrokeColor, brushSize, lineStyle, clearInteractiveDrafts, commitVectors, redrawOverlay]);

  const selectTool = useCallback(
    (next: ToolMode) => {
      clearInteractiveDrafts();
      setTool(next);
      trimCursorRef.current = null;
      snapGuidesRef.current = null;
      marqueeRef.current = null;
      if (next === 'bucket' || next === 'brush' || next === 'highlighter' || next === 'eraser') {
        setLastColoringTool(next);
        selectedIdsRef.current = [];
        setSelectedIds([]);
        setTextDraft(null);
      } else if (next === 'select') {
        setTextDraft(null);
      } else if (isWorksheetTool(next)) {
        setLastLineTool(next);
        selectedIdsRef.current = [];
        setSelectedIds([]);
        if (next !== 'text') {
          setTextDraft(null);
        }
      } else if (next === 'pan') {
        selectedIdsRef.current = [];
        setSelectedIds([]);
        setTextDraft(null);
      }
    },
    [clearInteractiveDrafts]
  );

  const selectColor = useCallback(
    (hex: string) => {
      if (hex === 'transparent') {
        setColor('transparent');
        if (selectedIdsRef.current.length > 0) {
          const selSet = new Set(selectedIdsRef.current);
          const updated = vectorObjectsRef.current.map((obj) =>
            selSet.has(obj.id) ? updateVectorStyleDeep(obj, { clearFill: true }) : obj
          );
          commitVectors(updated);
        }
        return;
      }

      if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
      const normalized = hex.toUpperCase();
      setColor(normalized);
      lastSolidColorRef.current = normalized;
      setRecentColors((prev) => {
        const filtered = prev.filter((c) => c.toUpperCase() !== normalized);
        return [normalized, ...filtered].slice(0, 8);
      });
      if (selectedIdsRef.current.length > 0) {
        const selSet = new Set(selectedIdsRef.current);
        const updated = vectorObjectsRef.current.map((obj) =>
          selSet.has(obj.id) ? updateVectorStyleDeep(obj, { color: normalized }) : obj
        );
        commitVectors(updated);
      }
      if (tool === 'eraser' || tool === 'pan' || tool === 'trim') {
        selectTool('brush');
      }
    },
    [tool, selectTool, commitVectors]
  );

  const handleLineStyleChange = useCallback(
    (style: LineStyle) => {
      setLineStyle(style);
      if (selectedIdsRef.current.length > 0) {
        const selSet = new Set(selectedIdsRef.current);
        let changed = false;
        const updated = vectorObjectsRef.current.map((obj) => {
          if (selSet.has(obj.id) && obj.kind !== 'text' && obj.kind !== 'stamp') {
            changed = true;
            return updateVectorStyleDeep(obj, { lineStyle: style });
          }
          return obj;
        });
        if (changed) {
          commitVectors(updated);
        }
      }
    },
    [commitVectors]
  );

  const handleLineWidthChange = useCallback(
    (nextWidth: number, commitHistory = false) => {
      const clamped = Math.max(1, Math.min(48, Math.round(nextWidth)));
      setBrushSize(clamped);
      if (selectedIdsRef.current.length > 0) {
        const selSet = new Set(selectedIdsRef.current);
        let changed = false;
        const updated = vectorObjectsRef.current.map((obj) => {
          if (selSet.has(obj.id) && obj.kind !== 'text' && obj.kind !== 'stamp') {
            changed = true;
            return updateVectorStyleDeep(obj, { strokeWidth: clamped });
          }
          return obj;
        });
        if (changed) {
          vectorObjectsRef.current = updated;
          setVectorObjects(updated);
          if (commitHistory) {
            pushSnapshot(null, updated);
          }
        }
      }
    },
    [pushSnapshot]
  );

  const handleTextSizeChange = useCallback((nextSize: number) => {
    setTextSize(nextSize);
    if (selectedIdsRef.current.length === 1) {
      const activeId = selectedIdsRef.current[0];
      const target = vectorObjectsRef.current.find((o) => o.id === activeId);
      if (target && target.kind === 'text' && target.text) {
        const dims = measureTextDimensions(target.text, nextSize);
        const updated = vectorObjectsRef.current.map((obj) =>
          obj.id === activeId
            ? { ...obj, fontSize: nextSize, width: dims.width, height: dims.height }
            : obj
        );
        vectorObjectsRef.current = updated;
        setVectorObjects(updated);
      }
    }
  }, []);

  const commitSelectedStyleToHistory = useCallback(() => {
    if (selectedIdsRef.current.length === 0) return;
    pushSnapshot(null, vectorObjectsRef.current);
  }, [pushSnapshot]);

  const handleDeleteSelected = useCallback(() => {
    const ids = selectedIdsRef.current;
    if (ids.length === 0) return;
    const selSet = new Set(ids);
    const next = vectorObjectsRef.current.filter((obj) => !selSet.has(obj.id));
    commitVectors(next, []);
    setSelectCursor('default');
  }, [commitVectors]);

  const handleMergeSelected = useCallback(() => {
    const ids = selectedIdsRef.current;
    if (ids.length < 2) return;
    const result = mergeVectorObjects(vectorObjectsRef.current, ids);
    if (!result) return;
    setMultiSelectMode(false);
    commitVectors(result.nextObjects, [result.mergedId]);
  }, [commitVectors]);

  const handleUnmergeSelected = useCallback(() => {
    const ids = selectedIdsRef.current;
    if (ids.length === 0) return;
    const result = unmergeVectorObjects(vectorObjectsRef.current, ids);
    if (!result) return;
    setMultiSelectMode(false);
    commitVectors(result.nextObjects, result.unmergedIds);
  }, [commitVectors]);

  const showLockNotice = useCallback(
    (
      kind: 'background' | 'color' | 'shape-global' | 'shape-item' | 'info',
      message: string,
      objectId?: string
    ) => {
      setLockNotice({ kind, message, objectId });
      if (lockNoticeTimerRef.current !== null) {
        window.clearTimeout(lockNoticeTimerRef.current);
      }
      lockNoticeTimerRef.current = window.setTimeout(() => {
        setLockNotice(null);
        lockNoticeTimerRef.current = null;
      }, 2800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (lockNoticeTimerRef.current !== null) {
        window.clearTimeout(lockNoticeTimerRef.current);
      }
    };
  }, []);

  const handleToggleSelectedFillLock = useCallback(() => {
    const ids = selectedIdsRef.current;
    if (ids.length === 0) return;
    const selSet = new Set(ids);
    const fillableSelected = vectorObjectsRef.current.filter(
      (obj) => selSet.has(obj.id) && isClosedFillableObject(obj)
    );
    if (fillableSelected.length === 0) return;
    const shouldLock = !fillableSelected.every((obj) => Boolean(obj.fillLocked));
    const next = vectorObjectsRef.current.map((obj) =>
      selSet.has(obj.id) && isClosedFillableObject(obj)
        ? updateVectorStyleDeep(obj, { fillLocked: shouldLock })
        : obj
    );
    commitVectors(next);
  }, [commitVectors]);

  const handleUnlockShapeById = useCallback(
    (objectId: string) => {
      const next = vectorObjectsRef.current.map((obj) =>
        obj.id === objectId ? updateVectorStyleDeep(obj, { fillLocked: false }) : obj
      );
      commitVectors(next);
    },
    [commitVectors]
  );

  const handleDuplicateSelected = useCallback(() => {
    const ids = selectedIdsRef.current;
    if (ids.length === 0) return;
    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : canvasDims.w;
    const h = canvas ? canvas.height : canvasDims.h;
    const result = duplicateVectorObjects(vectorObjectsRef.current, ids, w, h, 20);
    if (!result) return;
    commitVectors(result.nextObjects, result.duplicatedIds);
  }, [commitVectors, canvasDims.w, canvasDims.h]);

  const closeMobilePagesDrawer = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setPagesPanelOpen(false);
    }
  }, []);

  const startNewBlankPage = useCallback(() => {
    setPendingSwitch(null);
    setOpenFlyout(null);
    closeMobilePagesDrawer();
    if (onNewBlankPage && !sheet.isBlankCanvas) {
      onNewBlankPage();
    } else {
      setLocalBlankMode(true);
      setBlankNonce((n) => n + 1);
    }
  }, [onNewBlankPage, sheet.isBlankCanvas, closeMobilePagesDrawer]);

  const applySheetSelection = useCallback(
    (nextSheet: ColoringSheet) => {
      setPendingSwitch(null);
      setOpenFlyout(null);
      closeMobilePagesDrawer();
      setLocalBlankMode(false);
      if (onSelectSheet) {
        onSelectSheet(nextSheet);
      }
    },
    [onSelectSheet, closeMobilePagesDrawer]
  );

  const handleRequestNewBlankPage = useCallback(() => {
    const hasUnsaved = historyIndexRef.current > 0 || vectorObjectsRef.current.length > 0;
    if (hasUnsaved) {
      setOpenFlyout(null);
      setPendingSwitch({ kind: 'blank' });
    } else {
      startNewBlankPage();
    }
  }, [startNewBlankPage]);

  const handleRequestSelectSheet = useCallback(
    (nextSheet: ColoringSheet) => {
      if (!isBlankCanvas && nextSheet.id === sheet.id) {
        closeMobilePagesDrawer();
        return;
      }
      const hasUnsaved = historyIndexRef.current > 0 || vectorObjectsRef.current.length > 0;
      if (hasUnsaved) {
        setOpenFlyout(null);
        setPendingSwitch({ kind: 'sheet', sheet: nextSheet });
      } else {
        applySheetSelection(nextSheet);
      }
    },
    [isBlankCanvas, sheet.id, closeMobilePagesDrawer, applySheetSelection]
  );

  const confirmPendingSwitch = useCallback(() => {
    if (!pendingSwitch) return;
    if (pendingSwitch.kind === 'blank') {
      startNewBlankPage();
    } else {
      applySheetSelection(pendingSwitch.sheet);
    }
  }, [pendingSwitch, startNewBlankPage, applySheetSelection]);

  const commitTextDraft = useCallback(
    (draft: TextDraftState | null) => {
      if (!draft) return;
      const trimmed = draft.value.trim();
      setTextDraft(null);
      if (!trimmed) {
        if (draft.editingId) {
          const next = vectorObjectsRef.current.filter((obj) => obj.id !== draft.editingId);
          commitVectors(next, []);
        }
        return;
      }

      if (draft.editingId) {
        const next = vectorObjectsRef.current.map((obj) => {
          if (obj.id !== draft.editingId) return obj;
          const size = obj.fontSize || textSize;
          const dims = measureTextDimensions(trimmed, size);
          return {
            ...obj,
            text: trimmed,
            width: dims.width,
            height: dims.height,
          };
        });
        commitVectors(next, [draft.editingId]);
      } else {
        const created = createTextVectorObject(
          { x: draft.x, y: draft.y },
          trimmed,
          effectiveStrokeColor,
          textSize
        );
        commitVectors([...vectorObjectsRef.current, created], []);
      }
    },
    [effectiveStrokeColor, textSize, commitVectors]
  );

  const toggleFlyout = useCallback((panel: FlyoutPanel) => {
    setOpenFlyout((prev) => (prev === panel ? null : panel));
  }, []);

  // Reset page number & blank mode when switching to a different sheet
  useEffect(() => {
    setLocalBlankMode(Boolean(sheet.isBlankCanvas));
    setPdfPage(1);
    setPdfTotalPages(1);
    setPendingSwitch(null);
  }, [sheet.id, sheet.isBlankCanvas, sheet.sourcePdfUrl, sheet.uploadedFile]);

  // Load Blank White Canvas or high-res line-art (Direct PDF, Uploaded PDF/Image, or R2 SVG/PNG)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setZoom(100);
    setPan({ x: 0, y: 0 });
    setVectorObjects([]);
    vectorObjectsRef.current = [];
    draftVectorRef.current = null;
    curveDraftRef.current = null;
    polygonDraftRef.current = null;
    setActiveDraftBanner(null);
    setSelectedIds([]);
    selectedIdsRef.current = [];
    setMultiSelectMode(false);
    marqueeRef.current = null;
    snapGuidesRef.current = null;
    trimCursorRef.current = null;
    trimBaseObjectsRef.current = null;
    trimPointsRef.current = [];
    setTextDraft(null);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const finalizeCanvasImage = (w: number, h: number) => {
      setCanvasDims({ w, h });
      const initialData = ctx.getImageData(0, 0, w, h);
      baseImageRef.current = new ImageData(
        new Uint8ClampedArray(initialData.data),
        w,
        h
      );
      const mask = buildInkMask(initialData);
      inkMaskRef.current = mask;
      inkOverlayCanvasRef.current = buildInkOverlayCanvas(mask, w, h);
      brushClipMaskCanvasRef.current = null;

      let inkPixels = 0;
      for (let i = 0; i < mask.length; i++) {
        if (mask[i] > 72) inkPixels++;
      }
      setDetectedInkPct(Math.round((inkPixels / mask.length) * 1000) / 10);

      historyRef.current = [
        {
          imageData: new ImageData(new Uint8ClampedArray(initialData.data), w, h),
          vectors: [],
        },
      ];
      historyIndexRef.current = 0;
      syncHistoryFlags();
      setLoading(false);
    };

    const loadImageSource = (src: string, isFallback: boolean, preserveAspect = false) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        let targetW = paperSize === 'a4' ? 840 : 850;
        let targetH = paperSize === 'a4' ? 1188 : 1100;

        if (preserveAspect && img.naturalWidth > 0 && img.naturalHeight > 0) {
          const maxDim = 1040;
          const ratio = img.naturalWidth / img.naturalHeight;
          if (ratio >= 1) {
            targetW = Math.min(maxDim, Math.max(760, img.naturalWidth));
            targetH = Math.round(targetW / ratio);
          } else {
            targetH = Math.min(maxDim, Math.max(880, img.naturalHeight));
            targetW = Math.round(targetH * ratio);
          }
          canvas.width = targetW;
          canvas.height = targetH;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
        } else {
          // Fit coloring page line art crisply inside active US Letter / A4 aspect ratio
          canvas.width = targetW;
          canvas.height = targetH;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          const pad = 14;
          const availW = targetW - pad * 2;
          const availH = targetH - pad * 2;
          const natW = img.naturalWidth || availW;
          const natH = img.naturalHeight || availH;
          const scale = Math.min(availW / natW, availH / natH);
          const drawW = Math.round(natW * scale);
          const drawH = Math.round(natH * scale);
          const drawX = Math.round((targetW - drawW) / 2);
          const drawY = Math.round((targetH - drawH) / 2);
          ctx.drawImage(img, drawX, drawY, drawW, drawH);
        }
        finalizeCanvasImage(targetW, targetH);
        setTool('bucket');
        setLastColoringTool('bucket');
      };
      img.onerror = () => {
        if (cancelled) return;
        if (!isFallback && !sheet.uploadedFile) {
          loadImageSource(getLineArtDataUri(sheet.id), true, false);
        } else {
          setLoadError('Could not load this image file. Please try another PNG, JPG, or PDF.');
          setLoading(false);
        }
      };
      img.src = src;
    };

    if (isBlankCanvas) {
      const targetW = blankPaperSize === 'a4' ? 840 : 850;
      const targetH = blankPaperSize === 'a4' ? 1188 : 1100;
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      setPdfTotalPages(1);
      finalizeCanvasImage(targetW, targetH);
      setTool('brush');
      setLastColoringTool('brush');
      return () => {
        cancelled = true;
      };
    }

    if (sheet.uploadedFile?.kind === 'pdf' && sheet.uploadedFile.arrayBuffer) {
      renderPdfPageToCanvas(sheet.uploadedFile.arrayBuffer, canvas, pdfPage, 960)
        .then(({ width, height, numPages }) => {
          if (cancelled) return;
          setPdfTotalPages(numPages);
          finalizeCanvasImage(width, height);
          setTool('bucket');
          setLastColoringTool('bucket');
        })
        .catch(() => {
          if (!cancelled) {
            setLoadError('Could not render that PDF page. Try a standard printable PDF.');
            setLoading(false);
          }
        });
      return () => {
        cancelled = true;
      };
    }

    if (sheet.uploadedFile?.kind === 'image' && sheet.uploadedFile.dataUrl) {
      setPdfTotalPages(1);
      loadImageSource(sheet.uploadedFile.dataUrl, true, true);
      return () => {
        cancelled = true;
      };
    }

    if (sheet.sourcePdfUrl) {
      renderPdfPageToCanvas(sheet.sourcePdfUrl, canvas, pdfPage, 960)
        .then(({ width, height, numPages }) => {
          if (cancelled) return;
          setPdfTotalPages(numPages);
          finalizeCanvasImage(width, height);
          setTool('bucket');
          setLastColoringTool('bucket');
        })
        .catch(() => {
          if (!cancelled) {
            setLoadError('Could not load the source PDF.');
            setLoading(false);
          }
        });
      return () => {
        cancelled = true;
      };
    }

    setPdfTotalPages(1);
    const resolvedLineArtSrc =
      sheet.lineArtUrl && !sheet.lineArtUrl.startsWith('/cdn/')
        ? sheet.lineArtUrl
        : getLineArtDataUri(sheet.id);
    loadImageSource(resolvedLineArtSrc, resolvedLineArtSrc === getLineArtDataUri(sheet.id), false);

    return () => {
      cancelled = true;
    };
  }, [
    sheet.id,
    sheet.lineArtUrl,
    sheet.sourcePdfUrl,
    sheet.uploadedFile,
    isBlankCanvas,
    blankPaperSize,
    paperSize,
    blankNonce,
    pdfPage,
    syncHistoryFlags,
  ]);

  const restoreHistoryEntry = useCallback(
    (entry: HistoryEntry) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.putImageData(entry.imageData, 0, 0);
      const clonedVectors = cloneVectorObjects(entry.vectors);
      vectorObjectsRef.current = clonedVectors;
      setVectorObjects(clonedVectors);
      const existingIds = new Set(clonedVectors.map((v) => v.id));
      const remainingSelected = selectedIdsRef.current.filter((id) => existingIds.has(id));
      if (remainingSelected.length !== selectedIdsRef.current.length) {
        selectedIdsRef.current = remainingSelected;
        setSelectedIds(remainingSelected);
      }
      syncHistoryFlags();
    },
    [syncHistoryFlags]
  );

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    restoreHistoryEntry(historyRef.current[historyIndexRef.current]);
  }, [restoreHistoryEntry]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    restoreHistoryEntry(historyRef.current[historyIndexRef.current]);
  }, [restoreHistoryEntry]);

  const handleReset = useCallback(() => {
    const canvas = canvasRef.current;
    const base = baseImageRef.current;
    if (!canvas || !base) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const fresh = new ImageData(new Uint8ClampedArray(base.data), base.width, base.height);
    ctx.putImageData(fresh, 0, 0);
    vectorObjectsRef.current = [];
    draftVectorRef.current = null;
    curveDraftRef.current = null;
    polygonDraftRef.current = null;
    setActiveDraftBanner(null);
    setVectorObjects([]);
    selectedIdsRef.current = [];
    setSelectedIds([]);
    marqueeRef.current = null;
    snapGuidesRef.current = null;
    setTextDraft(null);
    pushSnapshot(fresh, []);
    setOpenFlyout(null);
  }, [pushSnapshot]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (pendingSwitch) {
          setPendingSwitch(null);
        } else if (textDraft) {
          setTextDraft(null);
        } else if (curveDraftRef.current || polygonDraftRef.current) {
          clearInteractiveDrafts();
          selectTool('select');
          redrawOverlay();
        } else if (openFlyout) {
          setOpenFlyout(null);
        } else if (selectedIdsRef.current.length > 0 || tool !== 'select') {
          selectedIdsRef.current = [];
          setSelectedIds([]);
          if (tool !== 'select') {
            selectTool('select');
          }
        } else {
          onClose();
        }
        return;
      }

      if (isEditingInput) return;

      if (e.key === 'Enter') {
        if (polygonDraftRef.current && polygonDraftRef.current.vertices.length >= 3) {
          e.preventDefault();
          commitPolygonDraft();
          return;
        }
        if (curveDraftRef.current?.phase === 'bend') {
          e.preventDefault();
          commitCurveDraft();
          return;
        }
      }

      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        selectTool('select');
        setOpenFlyout(null);
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIdsRef.current.length > 0) {
        e.preventDefault();
        handleDeleteSelected();
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'g' &&
        selectedIdsRef.current.length > 0
      ) {
        e.preventDefault();
        if (e.shiftKey) {
          handleUnmergeSelected();
        } else if (selectedIdsRef.current.length >= 2) {
          handleMergeSelected();
        }
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'd' &&
        selectedIdsRef.current.length > 0
      ) {
        e.preventDefault();
        handleDuplicateSelected();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    onClose,
    tool,
    selectTool,
    clearInteractiveDrafts,
    commitCurveDraft,
    commitPolygonDraft,
    redrawOverlay,
    handleUndo,
    handleRedo,
    openFlyout,
    textDraft,
    pendingSwitch,
    handleDeleteSelected,
    handleDuplicateSelected,
    handleMergeSelected,
    handleUnmergeSelected,
  ]);

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  // Multi-touch stage handlers (capture phase) for mobile pinch-zoom & two-finger pan
  const handleStagePointerDownCapture = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-studio-ui="true"]')) {
      return;
    }

    if (openFlyout !== null) {
      setOpenFlyout(null);
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      // Cancel any in-flight 1-finger raster stroke cleanly so pinching never leaves stray marks
      if (isDrawingRef.current && strokeBaseRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.putImageData(strokeBaseRef.current, 0, 0);
        }
      }
      // Cancel any in-flight vector draft, trim stroke, marquee, or transform cleanly
      if (activeTransformRef.current) {
        const tr = activeTransformRef.current;
        if (tr.mode === 'move') {
          const origMap = new Map(tr.items.map((it) => [it.id, it.orig]));
          vectorObjectsRef.current = vectorObjectsRef.current.map((obj) =>
            origMap.get(obj.id) ?? obj
          );
        } else {
          const orig = tr.orig;
          vectorObjectsRef.current = vectorObjectsRef.current.map((obj) =>
            obj.id === orig.id ? orig : obj
          );
        }
        activeTransformRef.current = null;
        setIsTransforming(false);
      }
      if (trimBaseObjectsRef.current) {
        vectorObjectsRef.current = trimBaseObjectsRef.current;
        trimBaseObjectsRef.current = null;
        trimPointsRef.current = [];
        trimTouchedRef.current = false;
      }
      marqueeRef.current = null;
      snapGuidesRef.current = null;
      clearInteractiveDrafts();
      redrawOverlay();

      isDrawingRef.current = false;
      isPanningRef.current = false;
      strokeBaseRef.current = null;
      strokePointsRef.current = [];
      brushClipMaskCanvasRef.current = null;
      wasPinchingRef.current = true;

      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        midX,
        midY,
        zoom,
        panX: pan.x,
        panY: pan.y,
      };
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      const scaleRatio = dist / pinchStartRef.current.dist;
      const nextZoom = Math.round(
        Math.max(50, Math.min(350, pinchStartRef.current.zoom * scaleRatio))
      );
      setZoom(nextZoom);
      setPan({
        x: pinchStartRef.current.panX + (midX - pinchStartRef.current.midX),
        y: pinchStartRef.current.panY + (midY - pinchStartRef.current.midY),
      });
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 0) {
      wasPinchingRef.current = false;
    }
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (loading || loadError) return;

    // Close & commit custom Polygon on double-click
    if (tool === 'polygon' && polygonDraftRef.current) {
      const verts = polygonDraftRef.current.vertices;
      if (verts.length >= 2) {
        const last = verts[verts.length - 1];
        const prev = verts[verts.length - 2];
        if (Math.hypot(last.x - prev.x, last.y - prev.y) < 8) {
          verts.pop();
        }
      }
      if (verts.length >= 3) {
        commitPolygonDraft();
      }
      return;
    }

    // Commit straight Curve on double-click during bend phase
    if (tool === 'curve' && curveDraftRef.current?.phase === 'bend') {
      commitCurveDraft();
      return;
    }

    if (tool !== 'select') return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    const hit = findTopmostVectorAt(pt, vectorObjectsRef.current);
    if (hit && hit.kind === 'text') {
      setTextDraft({
        x: hit.cx,
        y: hit.cy,
        value: hit.text || '',
        editingId: hit.id,
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Auto-close any open Photoshop flyout box immediately on canvas touch
    if (openFlyout !== null) {
      setOpenFlyout(null);
    }

    if (loading || loadError) return;
    if (activePointersRef.current.size >= 2 || wasPinchingRef.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const pt = getCanvasPoint(e.clientX, e.clientY);

    // Commit any active inline text draft if user taps on the canvas
    if (textDraft) {
      commitTextDraft(textDraft);
      if (tool !== 'text') return;
    }

    if (tool === 'pan' || e.button === 1) {
      canvas.setPointerCapture(e.pointerId);
      isPanningRef.current = true;
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
      return;
    }

    // Text Label Tool: open floating inline input right at clicked position
    if (tool === 'text') {
      setTextDraft({ x: pt.x, y: pt.y, value: '', editingId: null });
      return;
    }

    canvas.setPointerCapture(e.pointerId);

    // Select / Move / Multi-Select / Resize / Rotate Tool
    if (tool === 'select') {
      const currentSelectedList = vectorObjectsRef.current.filter((o) =>
        selectedIdsRef.current.includes(o.id)
      );
      const singleSelected = currentSelectedList.length === 1 ? currentSelectedList[0] : null;

      // 1. Check resize & rotate handles on single selected object first
      if (singleSelected) {
        const handle = hitTestSelectionHandle(pt, singleSelected, 20);
        if (handle === 'rotate') {
          activeTransformRef.current = {
            mode: 'rotate',
            id: singleSelected.id,
            orig: cloneVectorObject(singleSelected),
            moved: false,
          };
          setIsTransforming(true);
          setSelectCursor('grabbing');
          return;
        }
        if (handle) {
          activeTransformRef.current = {
            mode: 'resize',
            id: singleSelected.id,
            handle,
            orig: cloneVectorObject(singleSelected),
            moved: false,
          };
          setIsTransforming(true);
          setSelectCursor(
            handle === 'nw' || handle === 'se' ? 'nwse-resize' : 'nesw-resize'
          );
          return;
        }
      }

      // 2. Hit test vector objects (topmost first) for single/multi-select + drag-to-move
      const hit = findTopmostVectorAt(pt, vectorObjectsRef.current);
      const additive = e.shiftKey || multiSelectMode;

      if (hit) {
        let activeIds: string[];
        if (additive) {
          if (selectedIdsRef.current.includes(hit.id)) {
            const nextIds = selectedIdsRef.current.filter((id) => id !== hit.id);
            selectedIdsRef.current = nextIds;
            setSelectedIds(nextIds);
            redrawOverlay();
            return;
          }
          activeIds = [...selectedIdsRef.current, hit.id];
          selectedIdsRef.current = activeIds;
          setSelectedIds(activeIds);
        } else if (selectedIdsRef.current.includes(hit.id)) {
          activeIds = [...selectedIdsRef.current];
        } else {
          activeIds = [hit.id];
          selectedIdsRef.current = activeIds;
          setSelectedIds(activeIds);
        }

        const movingSet = new Set(activeIds);
        const movingItems = vectorObjectsRef.current.filter((o) => movingSet.has(o.id));
        const origBounds = getCombinedWorldBounds(movingItems);
        if (origBounds) {
          activeTransformRef.current = {
            mode: 'move',
            startPt: pt,
            items: movingItems.map((item) => ({
              id: item.id,
              orig: cloneVectorObject(item),
            })),
            origBounds,
            moved: false,
          };
          setIsTransforming(true);
          setSelectCursor('move');
        }
        redrawOverlay();
      } else {
        // Drag on empty canvas starts a marquee selection box
        const baseIds = additive ? [...selectedIdsRef.current] : [];
        if (!additive) {
          selectedIdsRef.current = [];
          setSelectedIds([]);
        }
        marqueeRef.current = {
          start: pt,
          current: pt,
          additive,
          baseIds,
        };
        setSelectCursor('default');
        redrawOverlay();
      }
      return;
    }

    // Shape Line Eraser (Trim Tool) — strictly destination-out on worksheet vector shapes
    if (tool === 'trim') {
      isDrawingRef.current = true;
      trimCursorRef.current = pt;
      trimBaseObjectsRef.current = cloneVectorObjects(vectorObjectsRef.current);
      trimPointsRef.current = [pt];
      const trimRadius = Math.max(5, brushSize * 0.85);
      const { nextObjects, touched } = applyTrimStrokeToObjects(
        trimBaseObjectsRef.current,
        trimPointsRef.current,
        trimRadius
      );
      trimTouchedRef.current = touched;
      vectorObjectsRef.current = nextObjects;
      redrawOverlay();
      return;
    }

    // MS Paint Click-Vertex Polygon Tool (click vertices, click start or double-click/Enter to close)
    if (tool === 'polygon') {
      if (!polygonDraftRef.current) {
        if (selectedIdsRef.current.length > 0) {
          selectedIdsRef.current = [];
          setSelectedIds([]);
        }
        polygonDraftRef.current = { vertices: [pt], cursor: pt };
        setActiveDraftBanner('polygon');
        redrawOverlay();
        return;
      }

      const verts = polygonDraftRef.current.vertices;
      const firstV = verts[0];
      const lastV = verts[verts.length - 1];

      // Close polygon if user clicks near the starting vertex
      if (verts.length >= 3 && Math.hypot(pt.x - firstV.x, pt.y - firstV.y) <= 16) {
        commitPolygonDraft();
        return;
      }

      const nextPt = constrainShapeEndPoint('polygon', lastV, pt, e.shiftKey);
      if (Math.hypot(nextPt.x - lastV.x, nextPt.y - lastV.y) >= 4) {
        verts.push(nextPt);
      }
      polygonDraftRef.current.cursor = nextPt;
      redrawOverlay();
      return;
    }

    // MS Paint 2-Step Curve Tool (Step 1: drag line, Step 2: drag anywhere to bend arc)
    if (tool === 'curve') {
      isDrawingRef.current = true;
      if (curveDraftRef.current?.phase === 'bend') {
        const { p0, p1 } = curveDraftRef.current;
        const ctrl = {
          x: 2 * pt.x - 0.5 * (p0.x + p1.x),
          y: 2 * pt.y - 0.5 * (p0.y + p1.y),
        };
        curveDraftRef.current.ctrl = ctrl;
        draftVectorRef.current = createCurveVectorObject(
          p0,
          ctrl,
          p1,
          effectiveStrokeColor,
          brushSize,
          lineStyle
        );
        redrawOverlay();
      } else {
        if (selectedIdsRef.current.length > 0) {
          selectedIdsRef.current = [];
          setSelectedIds([]);
        }
        startPtRef.current = pt;
        lastPtRef.current = pt;
        curveDraftRef.current = { phase: 'drag-line', p0: pt, p1: pt, ctrl: pt };
        draftVectorRef.current = null;
        redrawOverlay();
      }
      return;
    }

    // Editable Vector Shapes & Quick Stamps (live overlay preview, non-destructive vector layer)
    if (isVectorShapeTool(tool) || getStampKindFromTool(tool) !== null) {
      if (selectedIdsRef.current.length > 0) {
        selectedIdsRef.current = [];
        setSelectedIds([]);
      }
      isDrawingRef.current = true;
      startPtRef.current = pt;
      lastPtRef.current = pt;
      const stampKind = getStampKindFromTool(tool);
      if (stampKind) {
        draftVectorRef.current = createStampVectorObject(
          stampKind,
          pt,
          pt,
          effectiveStrokeColor,
          brushSize
        );
        redrawOverlay();
      } else {
        draftVectorRef.current = null;
      }
      return;
    }

    if (tool === 'bucket') {
      // 1. Attach fill directly to the topmost closed vector shape (or merged shape) first,
      //    so fills stay locked to the shape on move/resize/rotate/duplicate with zero border gap.
      //    Respects both global Shape Fill Lock, per-shape fillLocked, and Colour Locking.
      const vectorFillResult = fillVectorAtPoint(vectorObjectsRef.current, pt, color, {
        lockShapeFills,
        lockColoredAreas,
      });
      if (vectorFillResult.hit) {
        if (vectorFillResult.lockedReason === 'shape-locked') {
          if (lockShapeFills) {
            showLockNotice('shape-global', 'Shape fills are locked');
          } else {
            showLockNotice(
              'shape-item',
              'This shape fill is locked',
              vectorFillResult.lockedObjectId
            );
          }
          return;
        }
        if (vectorFillResult.lockedReason === 'color-locked') {
          showLockNotice('color', 'Colored shape is locked');
          return;
        }
        if (vectorFillResult.changed) {
          commitVectors(vectorFillResult.nextObjects);
        }
        return;
      }

      // 2. Otherwise flood-fill the raster coloring page or freehand drawing underneath.
      //    Respects Background Lock (prevents accidental outside white-space fills) and Colour Locking.
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const vectorMask = buildVectorBarrierMask(
        vectorObjectsRef.current,
        canvas.width,
        canvas.height
      );
      const rasterFillHex = color === 'transparent' ? '#FFFFFF' : color;
      const fillStatus = scanlineFloodFillWithLocks(
        imgData,
        pt.x,
        pt.y,
        rasterFillHex,
        tolerance,
        protectLines ? inkMaskRef.current : null,
        vectorMask,
        {
          lockBackground,
          lockColoredAreas,
        }
      );
      if (fillStatus === 'locked-background') {
        showLockNotice('background', 'Background is locked to prevent accidental fills');
        return;
      }
      if (fillStatus === 'locked-color') {
        showLockNotice('color', 'Colored area is locked');
        return;
      }
      if (fillStatus === 'blocked-outline') {
        showLockNotice('info', 'Tap inside an open white area — zoom in for small details');
        return;
      }
      if (fillStatus === 'same-color') {
        showLockNotice('info', 'Already filled with this color');
        return;
      }
      if (fillStatus === 'filled') {
        ctx.putImageData(imgData, 0, 0);
        pushSnapshot(imgData);
      }
      return;
    }

    // Translucent Highlighter Marker (for word tracking without hiding printed letters)
    if (tool === 'highlighter') {
      isDrawingRef.current = true;
      strokeBaseRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      strokePointsRef.current = [pt];
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.fillStyle = effectiveStrokeColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(10, brushSize) / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Textured Brush (Soft / Crayon / Marker / Pencil) + Optional "Stay Inside Lines" Clipping
    if (tool === 'brush') {
      isDrawingRef.current = true;
      lastPtRef.current = pt;
      const baseData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      strokeBaseRef.current = baseData;

      const baseCanvas = ensureOffscreenCanvas(strokeBaseCanvasRef, canvas.width, canvas.height);
      const baseCtx = baseCanvas.getContext('2d');
      if (baseCtx) {
        baseCtx.clearRect(0, 0, canvas.width, canvas.height);
        baseCtx.drawImage(canvas, 0, 0);
      }

      const strokeCanvas = ensureOffscreenCanvas(brushStrokeCanvasRef, canvas.width, canvas.height);
      const strokeCtx = strokeCanvas.getContext('2d');
      if (strokeCtx) {
        strokeCtx.clearRect(0, 0, canvas.width, canvas.height);
      }

      // Compute region clip mask when "Stay Inside Lines" (Magic Brush) is enabled
      if (stayInsideLines) {
        let clipMask = buildVectorRegionMaskCanvas(
          vectorObjectsRef.current,
          pt,
          canvas.width,
          canvas.height
        );
        if (!clipMask) {
          const vectorMask = buildVectorBarrierMask(
            vectorObjectsRef.current,
            canvas.width,
            canvas.height
          );
          clipMask = buildEnclosedRegionMaskCanvas(
            baseData,
            pt.x,
            pt.y,
            tolerance,
            inkMaskRef.current,
            vectorMask
          );
        }
        brushClipMaskCanvasRef.current = clipMask;
      } else {
        brushClipMaskCanvasRef.current = null;
      }

      if (strokeCtx) {
        drawTexturedBrushDab(strokeCtx, pt, effectiveStrokeColor, brushSize, brushStyle);
        compositeActiveBrushStroke(ctx);
      }
      return;
    }

    // Eraser (capture strokeBaseRef so accidental 2-finger pinch cancels cleanly)
    if (tool === 'eraser') {
      isDrawingRef.current = true;
      lastPtRef.current = pt;
      strokeBaseRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      if (protectLines && inkOverlayCanvasRef.current) {
        ctx.drawImage(inkOverlayCanvasRef.current, 0, 0);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointersRef.current.size >= 2 || wasPinchingRef.current) return;

    if (isPanningRef.current && panStartRef.current) {
      const dx = e.clientX - panStartRef.current.clientX;
      const dy = e.clientY - panStartRef.current.clientY;
      setPan({ x: panStartRef.current.panX + dx, y: panStartRef.current.panY + dy });
      return;
    }

    const rawPt = getCanvasPoint(e.clientX, e.clientY);

    // Trim Tool cursor & active line erasing
    if (tool === 'trim') {
      trimCursorRef.current = rawPt;
      if (isDrawingRef.current && trimBaseObjectsRef.current) {
        const pts = trimPointsRef.current;
        const prev = pts[pts.length - 1];
        if (!prev || Math.hypot(rawPt.x - prev.x, rawPt.y - prev.y) >= 2) {
          pts.push(rawPt);
          const trimRadius = Math.max(5, brushSize * 0.85);
          const { nextObjects, touched } = applyTrimStrokeToObjects(
            trimBaseObjectsRef.current,
            pts,
            trimRadius
          );
          trimTouchedRef.current = touched;
          vectorObjectsRef.current = nextObjects;
        }
      }
      redrawOverlay();
      return;
    }

    // Active Marquee Multi-Selection Box
    if (tool === 'select' && marqueeRef.current) {
      marqueeRef.current.current = rawPt;
      const hits = findVectorsInRect(
        marqueeRef.current.start,
        rawPt,
        vectorObjectsRef.current
      );
      const nextIds = Array.from(
        new Set([...marqueeRef.current.baseIds, ...hits.map((h) => h.id)])
      );
      selectedIdsRef.current = nextIds;
      setSelectedIds(nextIds);
      redrawOverlay();
      return;
    }

    // Active Select/Move/Resize/Rotate drag
    if (tool === 'select' && activeTransformRef.current) {
      const tr = activeTransformRef.current;

      if (tr.mode === 'move') {
        let dx = rawPt.x - tr.startPt.x;
        let dy = rawPt.y - tr.startPt.y;
        if (Math.hypot(dx, dy) > 1.5) tr.moved = true;

        const movingIdSet = new Set(tr.items.map((it) => it.id));
        const stationary = vectorObjectsRef.current.filter((o) => !movingIdSet.has(o.id));
        if (!e.altKey && stationary.length > 0 && tr.moved) {
          const shiftedBounds: WorldBounds = {
            minX: tr.origBounds.minX + dx,
            minY: tr.origBounds.minY + dy,
            maxX: tr.origBounds.maxX + dx,
            maxY: tr.origBounds.maxY + dy,
            width: tr.origBounds.width,
            height: tr.origBounds.height,
            cx: tr.origBounds.cx + dx,
            cy: tr.origBounds.cy + dy,
          };
          const snap = computeSnapAdjustment(shiftedBounds, stationary, 10);
          dx += snap.dx;
          dy += snap.dy;
          snapGuidesRef.current = snap.guides;
        } else {
          snapGuidesRef.current = null;
        }

        const origMap = new Map(tr.items.map((it) => [it.id, it.orig]));
        vectorObjectsRef.current = vectorObjectsRef.current.map((obj) => {
          const orig = origMap.get(obj.id);
          if (!orig) return obj;
          return {
            ...orig,
            cx: orig.cx + dx,
            cy: orig.cy + dy,
          };
        });
        redrawOverlay();
        return;
      }

      snapGuidesRef.current = null;
      let updatedObj: WorksheetVectorObject = tr.orig;
      if (tr.mode === 'resize') {
        tr.moved = true;
        updatedObj = resizeVectorObject(tr.orig, tr.handle, rawPt, e.shiftKey);
      } else if (tr.mode === 'rotate') {
        tr.moved = true;
        updatedObj = rotateVectorObject(tr.orig, rawPt, e.shiftKey);
      }

      vectorObjectsRef.current = vectorObjectsRef.current.map((obj) =>
        obj.id === tr.id ? updatedObj : obj
      );
      redrawOverlay();
      return;
    }

    // Hover cursor feedback when Select/Move tool is active
    if (tool === 'select' && !isDrawingRef.current) {
      let nextCursor: typeof selectCursor = 'default';
      const singleSelected =
        selectedIdsRef.current.length === 1
          ? vectorObjectsRef.current.find((o) => o.id === selectedIdsRef.current[0]) || null
          : null;
      if (singleSelected) {
        const h = hitTestSelectionHandle(rawPt, singleSelected, 18);
        if (h === 'rotate') nextCursor = 'grab';
        else if (h === 'nw' || h === 'se') nextCursor = 'nwse-resize';
        else if (h === 'ne' || h === 'sw') nextCursor = 'nesw-resize';
      }
      if (nextCursor === 'default' && findTopmostVectorAt(rawPt, vectorObjectsRef.current)) {
        nextCursor = 'move';
      }
      if (nextCursor !== selectCursor) {
        setSelectCursor(nextCursor);
      }
      return;
    }

    // Live rubber-band preview for Polygon vertex placement
    if (tool === 'polygon' && polygonDraftRef.current && polygonDraftRef.current.vertices.length > 0) {
      const verts = polygonDraftRef.current.vertices;
      const lastV = verts[verts.length - 1];
      polygonDraftRef.current.cursor = constrainShapeEndPoint('polygon', lastV, rawPt, e.shiftKey);
      redrawOverlay();
      return;
    }

    if (!isDrawingRef.current) return;

    // Live 2-step Curve preview (Step 1: straight segment, Step 2: quadratic arc bend)
    if (tool === 'curve' && curveDraftRef.current) {
      if (curveDraftRef.current.phase === 'drag-line') {
        const p0 = curveDraftRef.current.p0;
        const p1 = constrainShapeEndPoint('curve', p0, rawPt, e.shiftKey);
        const mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
        curveDraftRef.current.p1 = p1;
        curveDraftRef.current.ctrl = mid;
        draftVectorRef.current = createCurveVectorObject(
          p0,
          mid,
          p1,
          effectiveStrokeColor,
          brushSize,
          lineStyle
        );
      } else {
        const { p0, p1 } = curveDraftRef.current;
        const ctrl = {
          x: 2 * rawPt.x - 0.5 * (p0.x + p1.x),
          y: 2 * rawPt.y - 0.5 * (p0.y + p1.y),
        };
        curveDraftRef.current.ctrl = ctrl;
        draftVectorRef.current = createCurveVectorObject(
          p0,
          ctrl,
          p1,
          effectiveStrokeColor,
          brushSize,
          lineStyle
        );
      }
      redrawOverlay();
      return;
    }

    // Live vector preview on overlay canvas for Shapes & Stamps
    if ((isVectorShapeTool(tool) || getStampKindFromTool(tool) !== null) && startPtRef.current) {
      lastPtRef.current = rawPt;
      const stampKind = getStampKindFromTool(tool);
      if (stampKind) {
        draftVectorRef.current = createStampVectorObject(
          stampKind,
          startPtRef.current,
          rawPt,
          effectiveStrokeColor,
          brushSize
        );
      } else if (isVectorShapeTool(tool)) {
        draftVectorRef.current = createShapeFromDrag(
          tool,
          startPtRef.current,
          rawPt,
          e.shiftKey,
          effectiveStrokeColor,
          brushSize,
          lineStyle
        );
      }
      redrawOverlay();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Uniform-opacity smooth Highlighter stroke
    if (tool === 'highlighter' && strokeBaseRef.current) {
      strokePointsRef.current.push(rawPt);
      ctx.putImageData(strokeBaseRef.current, 0, 0);
      const pts = strokePointsRef.current;
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.strokeStyle = effectiveStrokeColor;
      ctx.lineWidth = Math.max(14, brushSize * 1.4);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Textured Brush (Soft / Crayon / Marker / Pencil) + Real-time Region Clipping
    if (tool === 'brush' && lastPtRef.current && brushStrokeCanvasRef.current) {
      const strokeCtx = brushStrokeCanvasRef.current.getContext('2d');
      if (strokeCtx) {
        drawTexturedBrushSegment(
          strokeCtx,
          lastPtRef.current,
          rawPt,
          effectiveStrokeColor,
          brushSize,
          brushStyle
        );
        compositeActiveBrushStroke(ctx);
      }
      lastPtRef.current = rawPt;
      return;
    }

    // Smooth Eraser
    if (tool === 'eraser' && lastPtRef.current) {
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(rawPt.x, rawPt.y);
      ctx.stroke();
      ctx.restore();
      if (protectLines && inkOverlayCanvasRef.current) {
        ctx.drawImage(inkOverlayCanvasRef.current, 0, 0);
      }
      lastPtRef.current = rawPt;
    }
  };

  const handlePointerUp = () => {
    if (isPanningRef.current) {
      isPanningRef.current = false;
      panStartRef.current = null;
      return;
    }

    // Finish marquee multi-selection box
    if (marqueeRef.current) {
      marqueeRef.current = null;
      redrawOverlay();
      return;
    }

    // Commit Select/Move/Resize/Rotate transform
    if (activeTransformRef.current) {
      const tr = activeTransformRef.current;
      activeTransformRef.current = null;
      snapGuidesRef.current = null;
      setIsTransforming(false);
      setSelectCursor('move');
      if (tr.moved) {
        commitVectors(vectorObjectsRef.current);
      } else {
        redrawOverlay();
      }
      return;
    }

    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      const startPt = startPtRef.current;
      startPtRef.current = null;
      lastPtRef.current = null;

      // Commit Shape Line Eraser (Trim) stroke to undo/redo history
      if (tool === 'trim') {
        trimBaseObjectsRef.current = null;
        trimPointsRef.current = [];
        if (trimTouchedRef.current) {
          trimTouchedRef.current = false;
          commitVectors(vectorObjectsRef.current);
        } else {
          redrawOverlay();
        }
        return;
      }

      // MS Paint 2-Step Curve commit / transition to bend step
      if (tool === 'curve' && curveDraftRef.current) {
        if (curveDraftRef.current.phase === 'drag-line') {
          const { p0, p1 } = curveDraftRef.current;
          if (Math.hypot(p1.x - p0.x, p1.y - p0.y) >= 4) {
            curveDraftRef.current.phase = 'bend';
            setActiveDraftBanner('curve-bend');
            redrawOverlay();
          } else {
            clearInteractiveDrafts();
            redrawOverlay();
          }
        } else {
          commitCurveDraft();
        }
        return;
      }

      // Commit editable vector shape or quick stamp to vector layer
      if (isVectorShapeTool(tool) || getStampKindFromTool(tool) !== null) {
        let finalObj = draftVectorRef.current;
        const stampKind = getStampKindFromTool(tool);
        if (!finalObj && stampKind && startPt) {
          finalObj = createStampVectorObject(
            stampKind,
            startPt,
            startPt,
            effectiveStrokeColor,
            brushSize
          );
        }
        draftVectorRef.current = null;
        if (finalObj) {
          commitVectors(
            [...vectorObjectsRef.current, finalObj],
            isVectorShapeTool(tool) ? [finalObj.id] : undefined
          );
        } else {
          redrawOverlay();
        }
        return;
      }

      strokeBaseRef.current = null;
      strokePointsRef.current = [];
      brushClipMaskCanvasRef.current = null;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      if (protectLines && inkMaskRef.current) {
        reapplyInkLines(imgData, inkMaskRef.current);
        ctx.putImageData(imgData, 0, 0);
      }
      pushSnapshot(imgData);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 15 : -15;
    setZoom((z) => Math.max(50, Math.min(350, z + delta)));
  };

  // Composite coloring canvas + editable vector overlay cleanly for Save JPG, Print, and PDF
  const createCompositedCanvas = useCallback((): HTMLCanvasElement | null => {
    const base = canvasRef.current;
    if (!base) return null;
    const out = document.createElement('canvas');
    out.width = base.width;
    out.height = base.height;
    const ctx = out.getContext('2d');
    if (!ctx) return base;
    ctx.drawImage(base, 0, 0);
    for (const obj of vectorObjectsRef.current) {
      drawWorksheetVectorObject(ctx, obj);
    }
    return out;
  }, []);

  const handleSaveJpg = () => {
    const composite = createCompositedCanvas();
    if (!composite) return;
    const link = document.createElement('a');
    link.download = isBlankCanvas
      ? `clorzilla-blank-drawing.jpg`
      : `clorzilla-${sheet.id}-colored.jpg`;
    link.href = createBrandedCanvasImageDataUrl(composite, 'image/jpeg', 0.94);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadPdf = async () => {
    const hasEdits = historyIndexRef.current > 0 || vectorObjectsRef.current.length > 0;
    if (hasEdits || sheet.uploadedFile || isBlankCanvas) {
      const composite = createCompositedCanvas();
      if (composite) {
        await downloadCanvasAsBrandedPdf(
          composite,
          paperSize,
          isBlankCanvas
            ? `clorzilla-blank-drawing-${paperSize}.pdf`
            : `clorzilla-${sheet.id}-${paperSize}.pdf`
        );
        return;
      }
    }
    if (!sheet.uploadedFile) {
      await downloadBrandedPdf(
        sheet.pdfUrls[paperSize],
        `clorzilla-${sheet.id}-${paperSize}.pdf`
      );
    }
  };

  const handlePrintColored = () => {
    const composite = createCompositedCanvas();
    if (!composite) return;
    const dataUrl = createBrandedCanvasImageDataUrl(composite, 'image/png');
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return;
    }

    doc.title = `${title} - clorzilla.com`;
    const style = doc.createElement('style');
    style.textContent = `@page { size: ${
      paperSize === 'a4' ? 'A4' : 'letter'
    }; margin: 10mm; } body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fff; } img { max-width: 100%; max-height: 96vh; object-fit: contain; }`;
    doc.head.appendChild(style);

    const img = doc.createElement('img');
    img.alt = title;
    const triggerPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => iframe.remove(), 600);
      }
    };
    img.addEventListener('load', triggerPrint, { once: true });
    img.addEventListener('error', () => iframe.remove(), { once: true });
    img.src = dataUrl;
    doc.body.appendChild(img);
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadFile) {
      onUploadFile(file);
      setOpenFlyout(null);
    }
    e.target.value = '';
  };

  const isColoringGroupActive =
    tool === 'bucket' || tool === 'brush' || tool === 'highlighter' || tool === 'eraser';
  const isLineGroupActive = isWorksheetTool(tool);

  const selectedObjects =
    selectedIds.length > 0
      ? vectorObjects.filter((obj) => selectedIds.includes(obj.id))
      : [];
  const selectedObject = selectedObjects.length === 1 ? selectedObjects[0] : null;
  const firstStrokeSelected =
    selectedObjects.find((obj) => obj.kind !== 'text' && obj.kind !== 'stamp') || null;
  const selectedFillableObjects = selectedObjects.filter((obj) => isClosedFillableObject(obj));
  const selectedFillLocked =
    selectedFillableObjects.length > 0 &&
    selectedFillableObjects.every((obj) => Boolean(obj.fillLocked));
  const hasSelectedMergedGroup = selectedObjects.some(
    (obj) => obj.kind === 'group' && Boolean(obj.children && obj.children.length > 0)
  );
  const activeLineWidth = firstStrokeSelected ? firstStrokeSelected.strokeWidth : brushSize;
  const activeLineStyle: LineStyle = firstStrokeSelected ? firstStrokeSelected.lineStyle : lineStyle;
  const actionsAnchor =
    selectedObjects.length > 0 && !isTransforming && !textDraft
      ? getFloatingActionsAnchor(selectedObjects, canvasDims.w, canvasDims.h)
      : null;

  const ActiveColoringIcon =
    lastColoringTool === 'bucket'
      ? PaintBucket
      : lastColoringTool === 'brush'
      ? Brush
      : lastColoringTool === 'highlighter'
      ? Highlighter
      : Eraser;

  const renderActiveLineIcon = (className: string) => {
    if (isVectorShapeTool(lastLineTool)) {
      return <ShapeIcon kind={lastLineTool} className={className} />;
    }
    if (lastLineTool === 'trim') return <Scissors className={className} />;
    if (lastLineTool === 'text') return <Type className={className} />;
    if (lastLineTool === 'stamp-check') return <Check className={className} />;
    if (lastLineTool === 'stamp-cross') return <X className={className} />;
    return <Star className={className} />;
  };

  const activeToolLabel =
    tool === 'bucket'
      ? t.canvas.bucket
      : tool === 'brush'
      ? t.canvas.brush
      : tool === 'highlighter'
      ? 'Track'
      : tool === 'eraser'
      ? t.canvas.eraser
      : tool === 'select'
      ? 'Select (V)'
      : tool === 'trim'
      ? 'Trim'
      : isVectorShapeTool(tool)
      ? SHAPE_META[tool].label
      : tool === 'text'
      ? 'Text'
      : tool === 'stamp-check'
      ? 'Check ✓'
      : tool === 'stamp-cross'
      ? 'Cross ✗'
      : tool === 'stamp-star'
      ? 'Star ★'
      : t.canvas.pan;

  const toolHint =
    tool === 'bucket'
      ? isBlankCanvas
        ? 'Tap inside any drawn shape or the background to fill with color.'
        : detectedInkPct !== null && !loading
        ? `Outlines detected (${detectedInkPct}% ink) — tap inside any shape to fill.`
        : 'Tap inside any enclosed shape to fill.'
      : tool === 'select'
      ? selectedObjects.length >= 2
        ? `${selectedObjects.length} shapes selected — drag together, Duplicate (Ctrl+D), or Merge into one shape.`
        : 'Click to select, drag to move (snaps to edges), Ctrl+D to duplicate, or Shift+Click / drag a box to multi-select.'
      : tool === 'trim'
      ? 'Drag over any shape or merged artwork line to erase overlapping parts without touching the background.'
      : isVectorShapeTool(tool)
      ? SHAPE_META[tool].hint
      : tool === 'text'
      ? 'Click anywhere on the canvas to type a short label (name, date, or answer).'
      : tool === 'stamp-check'
      ? 'Tap anywhere to stamp a Checkmark (✓), or drag to size it.'
      : tool === 'stamp-cross'
      ? 'Tap anywhere to stamp a Cross (✗), or drag to size it.'
      : tool === 'stamp-star'
      ? 'Tap anywhere to stamp a Star (★), or drag to size it.'
      : tool === 'highlighter'
      ? 'Translucent word-tracking marker that keeps printed letters readable.'
      : tool === 'brush'
      ? stayInsideLines
        ? 'Magic Brush ON — strokes stay cleanly inside the shape or outline where you start.'
        : 'Choose Soft Brush, Crayon, Marker, or Pencil textures for realistic coloring.'
      : tool === 'eraser'
      ? 'Erases color back to paper white while keeping black outlines sharp.'
      : 'Drag to move the page, or pinch with two fingers on mobile.';

  const cursorClass =
    tool === 'pan'
      ? 'cursor-grab active:cursor-grabbing'
      : tool === 'trim'
      ? 'cursor-none'
      : tool === 'select'
      ? selectCursor === 'move'
        ? 'cursor-move'
        : selectCursor === 'grab'
        ? 'cursor-grab'
        : selectCursor === 'grabbing'
        ? 'cursor-grabbing'
        : selectCursor === 'nwse-resize'
        ? 'cursor-nwse-resize'
        : selectCursor === 'nesw-resize'
        ? 'cursor-nesw-resize'
        : 'cursor-default'
      : tool === 'text'
      ? 'cursor-text'
      : tool === 'bucket' || isLineGroupActive
      ? 'cursor-crosshair'
      : 'cursor-cell';

  const showSelectContextBar =
    !loading &&
    !activeDraftBanner &&
    tool !== 'brush' &&
    tool !== 'bucket' &&
    ((tool === 'select' && vectorObjects.length > 0) || selectedObjects.length > 0);

  const hasContextSubBar =
    !loading &&
    (activeDraftBanner === 'curve-bend' ||
      activeDraftBanner === 'polygon' ||
      (!activeDraftBanner && (tool === 'brush' || tool === 'bucket')) ||
      showSelectContextBar);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.canvas.title}: ${title}`}
      className="fixed inset-0 z-50 bg-[#0F1E36]/90 backdrop-blur-sm flex flex-col"
    >
      {/* Hidden file picker shared between desktop header & mobile rail file menu */}
      {onUploadFile && (
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={handleLocalFileChange}
          className="hidden"
        />
      )}

      {/* Compact Top Studio Header Bar (Mobile & Tablet overflow-safe single-row) */}
      <div className="h-12 sm:h-14 px-2 sm:px-3.5 bg-[#0F1E36] text-white border-b border-white/10 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <span className="text-xs sm:text-sm lg:text-base font-extrabold truncate">{title}</span>
          {pdfTotalPages > 1 && (
            <div className="flex items-center gap-0.5 bg-white/10 rounded-lg px-1 py-0.5 text-xs font-bold shrink-0">
              <button
                type="button"
                disabled={pdfPage <= 1}
                onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                aria-label="Previous PDF page"
                className="p-0.5 disabled:opacity-35 hover:text-[#FFB703] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums px-1">
                {pdfPage}/{pdfTotalPages}
              </span>
              <button
                type="button"
                disabled={pdfPage >= pdfTotalPages}
                onClick={() => setPdfPage((p) => Math.min(pdfTotalPages, p + 1))}
                aria-label="Next PDF page"
                className="p-0.5 disabled:opacity-35 hover:text-[#FFB703] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 shrink-0">
          {availableSheets.length > 0 && (
            <button
              type="button"
              onClick={() => setPagesPanelOpen((open) => !open)}
              aria-expanded={pagesPanelOpen}
              title={pagesPanelOpen ? 'Hide Coloring Pages panel' : 'Browse Coloring Pages'}
              className={`h-8 sm:h-9 px-2 sm:px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                pagesPanelOpen
                  ? 'bg-[#2A9D8F] text-white hover:bg-[#228579]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {pagesPanelOpen ? (
                <PanelRightClose className="w-3.5 h-3.5" />
              ) : (
                <PanelRightOpen className="w-3.5 h-3.5 text-[#FFB703]" />
              )}
              <span className="hidden md:inline">Pages</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRequestNewBlankPage}
            title="Start a fresh blank white drawing page"
            className="hidden xl:inline-flex h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#2A9D8F]" />
            <span>New Blank Page</span>
          </button>

          {onUploadFile && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="hidden xl:inline-flex h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#FFB703]" />
              <span>Open PDF / Image</span>
            </button>
          )}

          {/* Always-reachable Undo / Redo */}
          <div className="flex items-center bg-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              aria-label={t.canvas.undo}
              title={`${t.canvas.undo} (Ctrl+Z)`}
              className="min-w-[32px] sm:min-w-[36px] h-7 sm:h-8 px-1.5 sm:px-2 rounded-md text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-35 hover:bg-white/15 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-4 h-4" />
              <span className="hidden xl:inline">{t.canvas.undo}</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              aria-label={t.canvas.redo}
              title={`${t.canvas.redo} (Ctrl+Shift+Z)`}
              className="min-w-[32px] sm:min-w-[36px] h-7 sm:h-8 px-1.5 sm:px-2 rounded-md text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-35 hover:bg-white/15 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-4 h-4" />
              <span className="hidden xl:inline">{t.canvas.redo}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            title={t.canvas.reset}
            aria-label={t.canvas.reset}
            className="hidden lg:inline-flex h-9 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t.canvas.reset}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadPdf()}
            title="Download PDF (includes coloring & worksheet annotations)"
            className="hidden lg:inline-flex h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={handlePrintColored}
            className="hidden md:inline-flex h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.canvas.print}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveJpg}
            aria-label={t.canvas.saveJpg}
            className="h-8 sm:h-9 px-2 sm:px-3 rounded-lg bg-[#E63946] hover:bg-[#D62839] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline lg:hidden">Save</span>
            <span className="hidden lg:inline">{t.canvas.saveJpg}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.canvas.close}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Single-Row Docked Contextual Tool Options Sub-Bar (never overlaps the drawing canvas on mobile/tablet) */}
      {hasContextSubBar && (
        <div
          data-studio-ui="true"
          onPointerDown={(e) => e.stopPropagation()}
          className="shrink-0 bg-[#152642] text-white border-b border-white/10 px-2 sm:px-4 py-1.5 overflow-x-auto [scrollbar-width:none]"
        >
          <div className="flex items-center sm:justify-center gap-1.5 w-max min-w-full flex-nowrap">
            {activeDraftBanner === 'curve-bend' && (
              <>
                <span className="text-xs font-bold whitespace-nowrap px-1">Drag to bend curve</span>
                <button
                  type="button"
                  onClick={commitCurveDraft}
                  className="h-7 px-2.5 rounded-md bg-[#2A9D8F] hover:bg-[#228579] text-white text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Finish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearInteractiveDrafts();
                    redrawOverlay();
                  }}
                  className="h-7 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </>
            )}

            {activeDraftBanner === 'polygon' && (
              <>
                <span className="text-xs font-bold whitespace-nowrap px-1">
                  Tap corners · Tap start to close
                </span>
                <button
                  type="button"
                  onClick={commitPolygonDraft}
                  className="h-7 px-2.5 rounded-md bg-[#2A9D8F] hover:bg-[#228579] text-white text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearInteractiveDrafts();
                    redrawOverlay();
                  }}
                  className="h-7 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </>
            )}

            {!activeDraftBanner && tool === 'brush' && (
              <>
                <div className="flex items-center gap-0.5 bg-white/10 rounded-lg p-0.5 shrink-0">
                  {BRUSH_STYLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBrushStyle(opt.id)}
                      className={`h-7 px-2 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        brushStyle === opt.id
                          ? 'bg-white text-[#0F1E36]'
                          : 'text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {opt.id === 'soft' ? 'Soft' : opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={stayInsideLines}
                  onClick={() => setStayInsideLines((v) => !v)}
                  title="Clip brush strokes inside the shape or black outlines"
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    stayInsideLines
                      ? 'bg-[#2A9D8F] text-white'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {stayInsideLines ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-[#FFB703]" />
                  )}
                  <span>Stay Inside Lines</span>
                </button>
              </>
            )}

            {!activeDraftBanner && tool === 'bucket' && (
              <>
                <button
                  type="button"
                  role="switch"
                  aria-checked={lockBackground}
                  onClick={() => setLockBackground((v) => !v)}
                  title={
                    lockBackground
                      ? 'Background is locked (prevents accidental outside white-space fills). Click to unlock and color the background.'
                      : 'Background is unlocked — click white space to color the background, or click here to lock it.'
                  }
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    lockBackground
                      ? 'bg-[#2A9D8F] text-white'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {lockBackground ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-[#FFB703]" />
                  )}
                  <span>{lockBackground ? 'BG Locked' : 'BG Unlocked'}</span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={lockColoredAreas}
                  onClick={() => setLockColoredAreas((v) => !v)}
                  title="Colour Locking: protect already-colored regions and shapes from being overwritten"
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    lockColoredAreas
                      ? 'bg-[#FFB703] text-[#0F1E36]'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {lockColoredAreas ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 opacity-75" />
                  )}
                  <span>Lock Colors</span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={lockShapeFills}
                  onClick={() => setLockShapeFills((v) => !v)}
                  title="Shape Fill Locking: protect drawn shapes from Paint Bucket fill changes"
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    lockShapeFills
                      ? 'bg-[#E63946] text-white'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {lockShapeFills ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 opacity-75" />
                  )}
                  <span>Lock Shapes</span>
                </button>
              </>
            )}

            {showSelectContextBar && (
              <>
                {firstStrokeSelected && (
                  <>
                    <label className="flex items-center gap-1.5 px-2 h-7 rounded-lg bg-white/10 text-[11px] font-bold whitespace-nowrap shrink-0">
                      <span className="text-slate-200">Width</span>
                      <input
                        type="range"
                        min={1}
                        max={36}
                        aria-label="Selected shape line width"
                        value={Math.max(1, Math.min(36, activeLineWidth))}
                        onChange={(e) => handleLineWidthChange(Number(e.target.value))}
                        onPointerUp={commitSelectedStyleToHistory}
                        onKeyUp={commitSelectedStyleToHistory}
                        className="w-20 sm:w-24 accent-[#FFB703] cursor-pointer"
                      />
                      <span className="w-7 text-right tabular-nums font-mono text-[#FFB703]">
                        {activeLineWidth}px
                      </span>
                    </label>
                    <div className="flex items-center gap-0.5 bg-white/10 rounded-lg p-0.5 shrink-0">
                      {(
                        [
                          { id: 'solid' as LineStyle, label: 'Solid' },
                          { id: 'dashed' as LineStyle, label: 'Dash' },
                          { id: 'dotted' as LineStyle, label: 'Dot' },
                        ]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleLineStyleChange(opt.id)}
                          className={`h-6 px-2 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            activeLineStyle === opt.id
                              ? 'bg-[#2A9D8F] text-white'
                              : 'text-slate-200 hover:bg-white/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {!firstStrokeSelected && selectedObject?.kind === 'text' && (
                  <label className="flex items-center gap-1.5 px-2 h-7 rounded-lg bg-white/10 text-[11px] font-bold whitespace-nowrap shrink-0">
                    <span className="text-slate-200">Size</span>
                    <input
                      type="range"
                      min={16}
                      max={72}
                      aria-label="Selected text size"
                      value={selectedObject.fontSize || textSize}
                      onChange={(e) => handleTextSizeChange(Number(e.target.value))}
                      onPointerUp={commitSelectedStyleToHistory}
                      onKeyUp={commitSelectedStyleToHistory}
                      className="w-20 sm:w-24 accent-[#FFB703] cursor-pointer"
                    />
                    <span className="w-8 text-right tabular-nums font-mono text-[#FFB703]">
                      {selectedObject.fontSize || textSize}px
                    </span>
                  </label>
                )}
                {selectedFillableObjects.length > 0 && (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={selectedFillLocked}
                    onClick={handleToggleSelectedFillLock}
                    title={
                      selectedFillLocked
                        ? 'Unlock this shape so Paint Bucket can change its fill'
                        : 'Lock this shape fill so Paint Bucket clicks cannot change its color'
                    }
                    className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedFillLocked
                        ? 'bg-[#E63946] text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {selectedFillLocked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 text-[#FFB703]" />
                    )}
                    <span>{selectedFillLocked ? 'Fill Locked' : 'Lock Fill'}</span>
                  </button>
                )}
                {tool !== 'select' && selectedObjects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => selectTool('select')}
                    title="Move, resize, or rotate selected shape"
                    className="h-7 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MousePointer2 className="w-3.5 h-3.5 text-[#FFB703]" />
                    <span>Move / Resize</span>
                  </button>
                )}
                {tool === 'select' && vectorObjects.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setMultiSelectMode((m) => !m)}
                      aria-pressed={multiSelectMode}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        multiSelectMode
                          ? 'bg-[#FFB703] text-[#0F1E36]'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {multiSelectMode ? 'Multi-Select: ON' : 'Select Multiple'}
                    </button>
                    {selectedObjects.length >= 2 && (
                      <button
                        type="button"
                        onClick={handleMergeSelected}
                        title="Merge selected shapes into one group (Ctrl+G)"
                        className="h-7 px-2.5 rounded-lg bg-[#2A9D8F] hover:bg-[#228579] text-white text-[11px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Combine className="w-3.5 h-3.5" />
                        <span>Merge ({selectedObjects.length})</span>
                      </button>
                    )}
                    {hasSelectedMergedGroup && (
                      <button
                        type="button"
                        onClick={handleUnmergeSelected}
                        title="Unmerge selected group back into separate shapes (Ctrl+Shift+G)"
                        className="h-7 px-2.5 rounded-lg bg-[#FFB703] hover:bg-[#F59E0B] text-[#0F1E36] text-[11px] font-extrabold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Ungroup className="w-3.5 h-3.5" />
                        <span>Unmerge</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => selectTool('trim')}
                      title="Trim / Erase overlapping shape lines"
                      className="h-7 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Scissors className="w-3.5 h-3.5 text-[#FFB703]" />
                      <span className="hidden sm:inline">Trim</span>
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Full-Viewport Canvas Workspace + Desktop Display Ad Sidebar */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
      <div
        onWheel={handleWheel}
        onPointerDownCapture={handleStagePointerDownCapture}
        onPointerMoveCapture={handleStagePointerMove}
        onPointerUpCapture={handleStagePointerUp}
        onPointerCancelCapture={handleStagePointerUp}
        className="flex-1 relative min-h-0 min-w-0 overflow-hidden bg-[#ECE8E1] dark:bg-[#0B1320] flex items-center justify-center select-none touch-none"
      >
        {/* Responsive Floating Toolbox: Horizontal Fixed Bottom Dock on Mobile (< md), Vertical Left Rail on Desktop (md+) */}
        <div
          data-studio-ui="true"
          className="no-print absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 md:bottom-auto md:left-3.5 md:top-1/2 md:translate-x-0 md:-translate-y-1/2 z-30 flex flex-col-reverse md:flex-row items-center md:items-start gap-2 pointer-events-none max-w-[calc(100vw-16px)] md:max-w-none md:max-h-[calc(100%-16px)]"
        >
          {/* Desktop-only collapsed reopen pill */}
          {!railExpanded && (
            <button
              type="button"
              onClick={() => setRailExpanded(true)}
              aria-label="Open tool box"
              title="Open tool box"
              className="hidden md:flex pointer-events-auto min-w-[46px] min-h-[46px] px-2.5 py-2 rounded-2xl bg-[#0F1E36]/95 text-white border border-white/15 shadow-2xl flex-col items-center justify-center gap-1 hover:bg-[#192D4E] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4 text-[#FFB703]" />
              {color === 'transparent' ? (
                <span className="relative w-4 h-4 rounded-full border-2 border-white/80 bg-white overflow-hidden block">
                  <span className="absolute inset-x-0 top-1/2 h-0.5 bg-[#E63946] -rotate-45 -translate-y-1/2" />
                </span>
              ) : (
                <span
                  className="w-4 h-4 rounded-full border-2 border-white/80"
                  style={{ backgroundColor: color }}
                />
              )}
            </button>
          )}

          <nav
            aria-label="Studio tools"
            className={`pointer-events-auto bg-[#0F1E36]/95 text-white border border-white/15 rounded-2xl shadow-2xl p-1 md:p-1.5 flex-row md:flex-col items-center gap-0.5 md:gap-1 max-w-full overflow-x-auto md:overflow-x-visible md:max-h-[calc(100dvh-116px)] md:overflow-y-auto [scrollbar-width:none] touch-pan-x md:touch-pan-y backdrop-blur-md ${
              railExpanded ? 'flex' : 'flex md:hidden'
            }`}
          >
            {/* Collapse Rail Button (Desktop only) */}
            <button
              type="button"
              onClick={() => {
                setOpenFlyout(null);
                setRailExpanded(false);
              }}
              aria-label="Hide tool box"
              title="Hide tool box"
              className="hidden md:flex w-11 h-7 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>

            <div className="hidden md:block w-7 h-px bg-white/10 my-0.5" />

            {/* 0. Primary Select / Move (Pointer) Tool — Always Visible (Shortcut: V) */}
            <button
              type="button"
              onClick={() => {
                selectTool('select');
                setOpenFlyout(null);
              }}
              aria-label="Select / Move (V)"
              aria-pressed={tool === 'select'}
              title="Select / Move (V)"
              className={`relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                tool === 'select'
                  ? 'bg-[#2A9D8F] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <MousePointer2 className="w-5 h-5" />
              {vectorObjects.length > 0 && (
                <span
                  className={`absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold tabular-nums flex items-center justify-center ${
                    tool === 'select'
                      ? 'bg-white text-[#0F1E36]'
                      : 'bg-[#2A9D8F] text-white'
                  }`}
                >
                  {vectorObjects.length}
                </span>
              )}
            </button>

            {/* 1a. Mobile Direct Fill Tool Button (< md) */}
            <button
              type="button"
              onClick={() => {
                if (tool === 'bucket') {
                  toggleFlyout('coloring');
                } else {
                  selectTool('bucket');
                  setOpenFlyout(null);
                }
              }}
              aria-label={t.canvas.bucket}
              aria-pressed={tool === 'bucket'}
              title={`${t.canvas.bucket} (Tap again for fill options)`}
              className={`md:hidden relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                tool === 'bucket'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <PaintBucket className="w-5 h-5" />
              <CornerFlyoutMark active={tool === 'bucket'} />
            </button>

            {/* 1b. Mobile Direct Brush / Eraser / Track Tool Button (< md) */}
            <button
              type="button"
              onClick={() => {
                if (tool === 'brush' || tool === 'highlighter' || tool === 'eraser') {
                  toggleFlyout('coloring');
                } else {
                  selectTool('brush');
                  setOpenFlyout(null);
                }
              }}
              aria-label={t.canvas.brush}
              aria-pressed={tool === 'brush' || tool === 'highlighter' || tool === 'eraser'}
              title={`${t.canvas.brush} (Tap again for brush, eraser & textures)`}
              className={`md:hidden relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                tool === 'brush' ||
                tool === 'highlighter' ||
                tool === 'eraser'
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              {tool === 'eraser' ? (
                <Eraser className="w-5 h-5" />
              ) : tool === 'highlighter' ? (
                <Highlighter className="w-5 h-5" />
              ) : (
                <Brush className="w-5 h-5" />
              )}
              <CornerFlyoutMark
                active={
                  tool === 'brush' ||
                  tool === 'highlighter' ||
                  tool === 'eraser'
                }
              />
            </button>

            {/* 1. Desktop Coloring & Tracing Group Toggle (md+) */}
            <button
              type="button"
              onClick={() => {
                if (!isColoringGroupActive) {
                  selectTool(lastColoringTool);
                  setOpenFlyout('coloring');
                } else {
                  toggleFlyout('coloring');
                }
              }}
              aria-label="Coloring & tracing tools"
              aria-expanded={openFlyout === 'coloring'}
              title="Coloring & Tracing (Fill, Brush, Track, Eraser)"
              className={`hidden md:flex relative w-11 h-11 shrink-0 rounded-xl items-center justify-center transition-colors cursor-pointer ${
                openFlyout === 'coloring' || isColoringGroupActive
                  ? 'bg-[#E63946] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <ActiveColoringIcon className="w-5 h-5" />
              <CornerFlyoutMark active={openFlyout === 'coloring' || isColoringGroupActive} />
            </button>

            {/* 2. Shapes & Worksheet Toolkit Toggle (Complete MS Paint Shapes, Trim, Text, Stamps) */}
            <button
              type="button"
              onClick={() => {
                if (selectedIdsRef.current.length > 0 && tool === 'select') {
                  toggleFlyout('lines');
                } else if (!isLineGroupActive) {
                  selectTool(lastLineTool);
                  setOpenFlyout('lines');
                } else {
                  toggleFlyout('lines');
                }
              }}
              aria-label="Shapes & worksheet tools"
              aria-expanded={openFlyout === 'lines'}
              title="Shapes & Worksheet Tools (Lines, Curves, Polygons, Arrows, Stars, Callouts, Text & Stamps)"
              className={`relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                openFlyout === 'lines' || isLineGroupActive
                  ? 'bg-[#2A9D8F] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              {renderActiveLineIcon('w-5 h-5')}
              <CornerFlyoutMark active={openFlyout === 'lines' || isLineGroupActive} />
            </button>

            {/* 3. Foreground Color Swatch Toggle */}
            <button
              type="button"
              onClick={() => toggleFlyout('color')}
              aria-label="Color palette"
              aria-expanded={openFlyout === 'color'}
              title="Colors & Custom Picker"
              className={`relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                openFlyout === 'color'
                  ? 'bg-white/20 ring-2 ring-[#FFB703]'
                  : 'hover:bg-white/10'
              }`}
            >
              {color === 'transparent' ? (
                <span
                  title="No Fill (Transparent)"
                  className="relative w-6 h-6 md:w-7 md:h-7 rounded-lg border-2 border-white bg-white shadow-inner block overflow-hidden"
                >
                  <span className="absolute inset-x-0 top-1/2 h-0.5 bg-[#E63946] -rotate-45 -translate-y-1/2" />
                </span>
              ) : (
                <span
                  className="w-6 h-6 md:w-7 md:h-7 rounded-lg border-2 border-white shadow-inner block"
                  style={{ backgroundColor: color }}
                />
              )}
              <CornerFlyoutMark active={openFlyout === 'color'} />
            </button>

            {/* 4. Size, Style & Outline Protection Toggle */}
            <button
              type="button"
              onClick={() => toggleFlyout('settings')}
              aria-label="Tool size & outline settings"
              aria-expanded={openFlyout === 'settings'}
              title="Size, Tolerance & Outline Protection"
              className={`relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                openFlyout === 'settings'
                  ? 'bg-white/20 text-[#FFB703]'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              <CornerFlyoutMark active={openFlyout === 'settings'} />
            </button>

            {/* 5. Zoom & Pan Navigation Toggle */}
            <button
              type="button"
              onClick={() => toggleFlyout('view')}
              aria-label="Zoom and pan controls"
              aria-expanded={openFlyout === 'view'}
              title={`Zoom & Pan (${zoom}%)`}
              className={`relative w-11 h-11 shrink-0 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                openFlyout === 'view' || tool === 'pan'
                  ? 'bg-[#FFB703] text-[#0F1E36]'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              {tool === 'pan' ? (
                <Hand className="w-5 h-5" />
              ) : (
                <ZoomIn className="w-5 h-5" />
              )}
              <CornerFlyoutMark active={openFlyout === 'view' || tool === 'pan'} />
            </button>

            <div className="hidden md:block w-7 h-px bg-white/10 my-0.5" />

            {/* 6. Page & Export Actions Toggle (More) */}
            <button
              type="button"
              onClick={() => toggleFlyout('file')}
              aria-label="Page actions and export"
              aria-expanded={openFlyout === 'file'}
              title="Open PDF/Image, Reset, Print & Download"
              className={`relative w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                openFlyout === 'file'
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <MoreHorizontal className="w-5 h-5" />
              <CornerFlyoutMark active={openFlyout === 'file'} />
            </button>
          </nav>

          {/* Contextual Nested Flyout Popover (opens above bottom dock on mobile, beside left rail on desktop) */}
          {openFlyout && (
            <div
              role="region"
              aria-label="Tool options panel"
              className="pointer-events-auto touch-pan-y w-[min(340px,calc(100vw-20px))] md:w-[292px] max-w-[calc(100vw-20px)] md:max-w-[calc(100vw-88px)] max-h-[min(56dvh,calc(100dvh-168px))] md:max-h-[calc(100dvh-124px)] overflow-y-auto rounded-2xl bg-white/98 dark:bg-[#111C2D]/98 text-[#0F1E36] dark:text-slate-100 border border-[#CBD5E1] dark:border-slate-700 shadow-2xl p-3 sm:p-3.5 backdrop-blur-md"
            >
              {/* Flyout 1: Coloring & Tracing Tools */}
              {openFlyout === 'coloring' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
                      Coloring &amp; Tracing
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenFlyout(null)}
                      aria-label="Close panel"
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'bucket' as ToolMode, label: t.canvas.bucket, sub: 'Tap to fill', icon: PaintBucket },
                      { id: 'brush' as ToolMode, label: t.canvas.brush, sub: 'Freehand pen', icon: Brush },
                      { id: 'highlighter' as ToolMode, label: 'Track', sub: 'Word marker', icon: Highlighter },
                      { id: 'eraser' as ToolMode, label: t.canvas.eraser, sub: 'Clean paper', icon: Eraser },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = tool === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectTool(item.id)}
                          className={`min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-2 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E63946] text-white shadow-sm'
                              : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold leading-tight truncate">
                              {item.label}
                            </div>
                            <div
                              className={`text-[10px] leading-tight truncate ${
                                active ? 'text-white/80' : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {item.sub}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Brush Textures & "Stay Inside Lines" Magic Toggle */}
                  {tool === 'brush' && (
                    <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2.5">
                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
                          Brush Texture
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {BRUSH_STYLE_OPTIONS.map((opt) => {
                            const active = brushStyle === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setBrushStyle(opt.id)}
                                className={`px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer border ${
                                  active
                                    ? 'bg-[#0F1E36] text-white border-[#0F1E36] dark:bg-white dark:text-[#0F1E36] dark:border-white shadow-sm'
                                    : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                                }`}
                              >
                                <div className="text-xs font-extrabold leading-tight">
                                  {opt.label}
                                </div>
                                <div
                                  className={`text-[10px] leading-tight mt-0.5 ${
                                    active
                                      ? 'text-white/75 dark:text-[#0F1E36]/75'
                                      : 'text-[#64748B] dark:text-slate-400'
                                  }`}
                                >
                                  {opt.desc}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={stayInsideLines}
                        onClick={() => setStayInsideLines((v) => !v)}
                        className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          stayInsideLines
                            ? 'bg-[#2A9D8F] text-white border-[#228579] shadow-sm'
                            : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {stayInsideLines ? (
                            <Lock className="w-4 h-4 shrink-0" />
                          ) : (
                            <Sparkles className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                          )}
                          <span className="text-left min-w-0">
                            <span className="block text-xs font-extrabold leading-tight">
                              Stay Inside Lines
                            </span>
                            <span
                              className={`block text-[10px] leading-tight ${
                                stayInsideLines ? 'text-white/85' : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              Magic Brush clipping
                            </span>
                          </span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${
                            stayInsideLines
                              ? 'bg-white text-[#0F1E36]'
                              : 'bg-slate-200 dark:bg-slate-700 text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {stayInsideLines ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Quick Size / Tolerance right inside Coloring Box */}
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                    {tool === 'bucket' ? (
                      <div className="space-y-2.5">
                        <div>
                          <div className="flex items-center justify-between text-xs font-bold mb-1">
                            <span>{t.canvas.tolerance}</span>
                            <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                              {tolerance}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={tolerance}
                            onChange={(e) => setTolerance(Number(e.target.value))}
                            className="w-full accent-[#E63946] cursor-pointer"
                          />
                        </div>

                        <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 space-y-1.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                            Fill &amp; Color Locks
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={lockBackground}
                            onClick={() => setLockBackground((v) => !v)}
                            className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              lockBackground
                                ? 'bg-[#2A9D8F] text-white border-[#228579] shadow-sm'
                                : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {lockBackground ? (
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                              )}
                              <span className="text-left min-w-0">
                                <span className="block text-xs font-extrabold leading-tight">
                                  Lock Background
                                </span>
                                <span
                                  className={`block text-[10px] leading-tight ${
                                    lockBackground
                                      ? 'text-white/85'
                                      : 'text-[#64748B] dark:text-slate-400'
                                  }`}
                                >
                                  Protect outer white space
                                </span>
                              </span>
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${
                                lockBackground
                                  ? 'bg-white text-[#0F1E36]'
                                  : 'bg-slate-200 dark:bg-slate-700 text-[#64748B] dark:text-slate-300'
                              }`}
                            >
                              {lockBackground ? 'ON' : 'OFF'}
                            </span>
                          </button>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={lockColoredAreas}
                            onClick={() => setLockColoredAreas((v) => !v)}
                            className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              lockColoredAreas
                                ? 'bg-[#0F1E36] text-white border-[#0F1E36] dark:bg-[#FFB703] dark:text-[#0F1E36] dark:border-[#FFB703] shadow-sm'
                                : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {lockColoredAreas ? (
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                              )}
                              <span className="text-left min-w-0">
                                <span className="block text-xs font-extrabold leading-tight">
                                  Lock Colored Areas
                                </span>
                                <span
                                  className={`block text-[10px] leading-tight ${
                                    lockColoredAreas
                                      ? 'text-white/80 dark:text-[#0F1E36]/80'
                                      : 'text-[#64748B] dark:text-slate-400'
                                  }`}
                                >
                                  Don&apos;t overwrite filled colors
                                </span>
                              </span>
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${
                                lockColoredAreas
                                  ? 'bg-white text-[#0F1E36]'
                                  : 'bg-slate-200 dark:bg-slate-700 text-[#64748B] dark:text-slate-300'
                              }`}
                            >
                              {lockColoredAreas ? 'ON' : 'OFF'}
                            </span>
                          </button>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={lockShapeFills}
                            onClick={() => setLockShapeFills((v) => !v)}
                            className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              lockShapeFills
                                ? 'bg-[#E63946] text-white border-[#C92A37] shadow-sm'
                                : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {lockShapeFills ? (
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                              )}
                              <span className="text-left min-w-0">
                                <span className="block text-xs font-extrabold leading-tight">
                                  Lock Shape Fills
                                </span>
                                <span
                                  className={`block text-[10px] leading-tight ${
                                    lockShapeFills
                                      ? 'text-white/85'
                                      : 'text-[#64748B] dark:text-slate-400'
                                  }`}
                                >
                                  Protect drawn shapes from fill
                                </span>
                              </span>
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${
                                lockShapeFills
                                  ? 'bg-white text-[#0F1E36]'
                                  : 'bg-slate-200 dark:bg-slate-700 text-[#64748B] dark:text-slate-300'
                              }`}
                            >
                              {lockShapeFills ? 'ON' : 'OFF'}
                            </span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>{t.canvas.brushSize}</span>
                          <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                            {brushSize}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={2}
                          max={48}
                          value={brushSize}
                          onChange={(e) => setBrushSize(Number(e.target.value))}
                          className="w-full accent-[#E63946] cursor-pointer"
                        />
                        <div className="grid grid-cols-4 gap-1.5">
                          {BRUSH_SIZE_PRESETS.map((preset) => {
                            const active = brushSize === preset.size;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => setBrushSize(preset.size)}
                                className={`h-9 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#0F1E36] text-white dark:bg-white dark:text-[#0F1E36]'
                                    : 'bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                                title={preset.label}
                                aria-label={`Brush size ${preset.label}`}
                              >
                                <span
                                  className="rounded-full bg-current block shrink-0"
                                  style={{
                                    width: Math.min(14, Math.max(4, Math.round(preset.size * 0.36))),
                                    height: Math.min(14, Math.max(4, Math.round(preset.size * 0.36))),
                                  }}
                                />
                                <span className="text-[10px] font-extrabold">{preset.id}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Flyout 2: Complete MS Paint Shapes Library & Worksheet Tools */}
              {openFlyout === 'lines' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white block truncate">
                        Shapes &amp; Worksheet
                      </span>
                      {isVectorShapeTool(tool) && (
                        <span className="text-[10px] font-bold text-[#2A9D8F] block truncate">
                          {SHAPE_META[tool].label}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenFlyout(null)}
                      aria-label="Close panel"
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Classic MS Paint Shapes Library grouped cleanly */}
                  <div className="space-y-2">
                    {SHAPE_GROUPS.map((group) => (
                      <div key={group.title}>
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                          {group.title}
                        </div>
                        <div className={`grid ${group.cols} gap-1.5`}>
                          {group.kinds.map((shapeKind) => {
                            const meta = SHAPE_META[shapeKind];
                            const active = tool === shapeKind;
                            return (
                              <button
                                key={shapeKind}
                                type="button"
                                title={meta.label}
                                aria-label={meta.label}
                                aria-pressed={active}
                                onClick={() => selectTool(shapeKind)}
                                className={`h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#2A9D8F] text-white shadow-sm'
                                    : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                                }`}
                              >
                                <ShapeIcon kind={shapeKind} className="w-4 h-4" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Worksheet Edit, Text & Quick Stamps */}
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                      Trim, Text &amp; Stamps
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[
                        {
                          id: 'trim' as ToolMode,
                          label: 'Trim',
                          title: 'Trim / Erase overlapping shape lines',
                          icon: Scissors,
                          activeClass: 'bg-[#E63946] text-white shadow-sm',
                        },
                        {
                          id: 'text' as ToolMode,
                          label: 'Text',
                          title: 'Add Text Label',
                          icon: Type,
                          activeClass: 'bg-[#2A9D8F] text-white shadow-sm',
                        },
                        {
                          id: 'stamp-check' as ToolMode,
                          label: '✓',
                          title: 'Checkmark Stamp',
                          icon: Check,
                          activeClass: 'bg-[#2A9D8F] text-white shadow-sm',
                        },
                        {
                          id: 'stamp-cross' as ToolMode,
                          label: '✗',
                          title: 'Cross Stamp',
                          icon: X,
                          activeClass: 'bg-[#2A9D8F] text-white shadow-sm',
                        },
                        {
                          id: 'stamp-star' as ToolMode,
                          label: '★',
                          title: 'Star Stamp',
                          icon: Star,
                          activeClass: 'bg-[#2A9D8F] text-white shadow-sm',
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = tool === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            title={item.title}
                            aria-label={item.title}
                            onClick={() => selectTool(item.id)}
                            className={`min-h-[42px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold leading-tight transition-colors cursor-pointer ${
                              active
                                ? item.activeClass
                                : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Contextual Style / Size Controls */}
                  {tool === 'trim' ? (
                    <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>Trim Eraser Size</span>
                        <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                          {brushSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={36}
                        value={Math.max(4, Math.min(36, brushSize))}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-full accent-[#E63946] cursor-pointer"
                      />
                    </div>
                  ) : tool === 'text' || selectedObject?.kind === 'text' ? (
                    <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>Text Size</span>
                        <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                          {selectedObject?.kind === 'text' && selectedObject.fontSize
                            ? selectedObject.fontSize
                            : textSize}
                          px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={72}
                        value={
                          selectedObject?.kind === 'text' && selectedObject.fontSize
                            ? selectedObject.fontSize
                            : textSize
                        }
                        onChange={(e) => handleTextSizeChange(Number(e.target.value))}
                        onPointerUp={commitSelectedStyleToHistory}
                        className="w-full accent-[#2A9D8F] cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2.5">
                      {/* Line Style: Solid / Dashed / Dotted */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-[#64748B] dark:text-slate-400 mb-1">
                          <span>Line Style</span>
                          {firstStrokeSelected && (
                            <span className="text-[10px] font-extrabold text-[#2A9D8F]">
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                          {(['solid', 'dashed', 'dotted'] as LineStyle[]).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => handleLineStyleChange(style)}
                              className={`min-h-[32px] text-xs font-bold rounded-lg capitalize transition-colors cursor-pointer ${
                                activeLineStyle === style
                                  ? 'bg-[#2A9D8F] text-white'
                                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                              }`}
                            >
                              {style}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Line Thickness */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className="flex items-center gap-1.5">
                            <span>Line Width</span>
                            {firstStrokeSelected && (
                              <span className="text-[10px] font-extrabold text-[#2A9D8F]">
                                (Selected)
                              </span>
                            )}
                          </span>
                          <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                            {activeLineWidth}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={36}
                          value={Math.max(1, Math.min(36, activeLineWidth))}
                          onChange={(e) => handleLineWidthChange(Number(e.target.value))}
                          onPointerUp={commitSelectedStyleToHistory}
                          onKeyUp={commitSelectedStyleToHistory}
                          className="w-full accent-[#2A9D8F] cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-snug">
                    {toolHint}
                  </p>
                </div>
              )}

              {/* Flyout 3: Quick Color Palette (Recent Colors + Preset Palettes + No Fill + Custom Picker) */}
              {openFlyout === 'color' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
                      Color Palette
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenFlyout(null)}
                      aria-label="Close colors"
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Recent Colors Row at Top (auto-tracks last 8 used colors without duplicates) */}
                  {recentColors.length > 0 && (
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
                        Recent Colors
                      </div>
                      <div className="grid grid-cols-8 gap-1.5">
                        {recentColors.map((hex) => {
                          const active = color.toUpperCase() === hex.toUpperCase();
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => selectColor(hex)}
                              title={hex}
                              aria-label={`Recent color ${hex}`}
                              style={{ backgroundColor: hex }}
                              className={`w-full aspect-square rounded-lg border cursor-pointer transition-transform ${
                                active
                                  ? 'ring-2 ring-offset-1 ring-[#0F1E36] dark:ring-white scale-105 border-black/30'
                                  : 'border-black/15 hover:scale-105'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Switchable Preset Palette Tabs */}
                  <div className="space-y-2 pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                    <div
                      role="tablist"
                      aria-label="Preset color palettes"
                      className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700"
                    >
                      {PALETTE_PRESETS.map((preset) => {
                        const active = activePalette === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActivePalette(preset.id)}
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer truncate ${
                              active
                                ? 'bg-[#0F1E36] text-white dark:bg-white dark:text-[#0F1E36] shadow-xs'
                                : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* 16 Swatches for Selected Preset */}
                    <div className="grid grid-cols-4 gap-2">
                      {(
                        PALETTE_PRESETS.find((p) => p.id === activePalette) || PALETTE_PRESETS[0]
                      ).swatches.map((swatch) => {
                        const selected = color.toUpperCase() === swatch.hex.toUpperCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            title={swatch.name}
                            aria-label={swatch.name}
                            onClick={() => selectColor(swatch.hex)}
                            style={{ backgroundColor: swatch.hex }}
                            className={`w-full h-9 rounded-xl border transition-transform cursor-pointer ${
                              selected
                                ? 'ring-2 ring-offset-2 ring-[#0F1E36] dark:ring-white dark:ring-offset-slate-900 scale-105 border-black/25'
                                : 'border-black/15 hover:scale-105'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* No Fill (Transparent) Swatch + Custom Color Picker */}
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2">
                    <button
                      type="button"
                      onClick={() => selectColor('transparent')}
                      aria-pressed={color === 'transparent'}
                      className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer ${
                        color === 'transparent'
                          ? 'bg-[#0F1E36] text-white border-[#0F1E36] dark:bg-white dark:text-[#0F1E36]'
                          : 'bg-[#FAF8F5] dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="relative w-6 h-6 rounded-md border border-slate-300 bg-white overflow-hidden block shrink-0">
                          <span className="absolute inset-x-0 top-1/2 h-0.5 bg-[#E63946] -rotate-45 -translate-y-1/2" />
                        </span>
                        <span>No Fill (Transparent)</span>
                      </span>
                      <span className="text-[10px] opacity-75">Clear fill</span>
                    </button>

                    <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                      <div className="flex items-center gap-2 min-w-0">
                        {color === 'transparent' ? (
                          <span className="relative w-7 h-7 rounded-lg border border-slate-300 bg-white overflow-hidden block shrink-0">
                            <span className="absolute inset-x-0 top-1/2 h-0.5 bg-[#E63946] -rotate-45 -translate-y-1/2" />
                          </span>
                        ) : (
                          <span
                            className="w-7 h-7 rounded-lg border border-black/20 shrink-0"
                            style={{ backgroundColor: color }}
                          />
                        )}
                        <span className="text-xs font-mono font-bold uppercase text-[#1E293B] dark:text-slate-200 truncate">
                          {color === 'transparent' ? 'NO FILL' : color}
                        </span>
                      </div>
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold cursor-pointer shrink-0">
                        <span>{t.canvas.customColor}</span>
                        <input
                          type="color"
                          value={effectiveStrokeColor}
                          onChange={(e) => selectColor(e.target.value)}
                          aria-label={t.canvas.customColor}
                          className="w-5 h-5 rounded border-0 cursor-pointer bg-transparent p-0"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Flyout 4: Tool Settings & Outline Protection */}
              {openFlyout === 'settings' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
                      Tool Settings · {activeToolLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenFlyout(null)}
                      aria-label="Close settings"
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {firstStrokeSelected ? (
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span>Line Width (Selected)</span>
                          <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                            {activeLineWidth}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={36}
                          value={Math.max(1, Math.min(36, activeLineWidth))}
                          onChange={(e) => handleLineWidthChange(Number(e.target.value))}
                          onPointerUp={commitSelectedStyleToHistory}
                          onKeyUp={commitSelectedStyleToHistory}
                          className="w-full accent-[#2A9D8F] cursor-pointer"
                        />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#64748B] dark:text-slate-400 mb-1">
                          Line Style
                        </div>
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                          {(['solid', 'dashed', 'dotted'] as LineStyle[]).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => handleLineStyleChange(style)}
                              className={`min-h-[30px] text-xs font-bold rounded-lg capitalize transition-colors cursor-pointer ${
                                activeLineStyle === style
                                  ? 'bg-[#2A9D8F] text-white'
                                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36] dark:hover:text-white'
                              }`}
                            >
                              {style}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : selectedObject?.kind === 'text' ? (
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>Text Size (Selected)</span>
                        <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                          {selectedObject.fontSize || textSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={72}
                        value={selectedObject.fontSize || textSize}
                        onChange={(e) => handleTextSizeChange(Number(e.target.value))}
                        onPointerUp={commitSelectedStyleToHistory}
                        onKeyUp={commitSelectedStyleToHistory}
                        className="w-full accent-[#2A9D8F] cursor-pointer"
                      />
                    </div>
                  ) : tool === 'bucket' ? (
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>{t.canvas.tolerance}</span>
                        <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                          {tolerance}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={tolerance}
                        onChange={(e) => setTolerance(Number(e.target.value))}
                        className="w-full accent-[#E63946] cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span>{t.canvas.brushSize}</span>
                        <span className="tabular-nums font-mono text-[#64748B] dark:text-slate-400">
                          {brushSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={48}
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-full accent-[#E63946] cursor-pointer"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold cursor-pointer select-none">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                        <span>{t.canvas.keepLines}</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={protectLines}
                        onChange={(e) => setProtectLines(e.target.checked)}
                        className="w-4 h-4 accent-[#2A9D8F] rounded cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold cursor-pointer select-none">
                      <span className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                        <span>Lock Background Space</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={lockBackground}
                        onChange={(e) => setLockBackground(e.target.checked)}
                        className="w-4 h-4 accent-[#2A9D8F] rounded cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold cursor-pointer select-none">
                      <span className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-[#FFB703] shrink-0" />
                        <span>Lock Colored Areas</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={lockColoredAreas}
                        onChange={(e) => setLockColoredAreas(e.target.checked)}
                        className="w-4 h-4 accent-[#2A9D8F] rounded cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold cursor-pointer select-none">
                      <span className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-[#E63946] shrink-0" />
                        <span>Lock Shape Fills</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={lockShapeFills}
                        onChange={(e) => setLockShapeFills(e.target.checked)}
                        className="w-4 h-4 accent-[#E63946] rounded cursor-pointer"
                      />
                    </label>
                  </div>

                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-snug">
                    {toolHint}
                  </p>
                </div>
              )}

              {/* Flyout 5: Zoom & Pan Navigation */}
              {openFlyout === 'view' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
                      Zoom &amp; Move
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenFlyout(null)}
                      aria-label="Close zoom panel"
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      selectTool('pan');
                      setOpenFlyout(null);
                    }}
                    className={`w-full min-h-[44px] px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      tool === 'pan'
                        ? 'bg-[#FFB703] text-[#0F1E36]'
                        : 'bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Hand className="w-4 h-4" />
                    <span>{t.canvas.pan} Canvas</span>
                  </button>

                  <div className="flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(50, z - 25))}
                      aria-label="Zoom out"
                      className="flex-1 h-10 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="w-14 text-center text-xs font-extrabold tabular-nums">
                      {zoom}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(350, z + 25))}
                      aria-label="Zoom in"
                      className="flex-1 h-10 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setZoom(100);
                      setPan({ x: 0, y: 0 });
                    }}
                    className="w-full h-10 rounded-xl border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{t.canvas.fit} Screen (100%)</span>
                  </button>

                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-snug">
                    On mobile, pinch with two fingers anywhere on the sheet to zoom and pan without switching tools.
                  </p>
                </div>
              )}

              {/* Flyout 6: File & Page Actions (Mobile-Accessible) */}
              {openFlyout === 'file' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
                      Page Actions
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenFlyout(null)}
                      aria-label="Close page actions"
                      className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-[#64748B] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestNewBlankPage}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-2.5 cursor-pointer"
                  >
                    <FilePlus2 className="w-4 h-4 text-[#2A9D8F]" />
                    <span>New Blank Page</span>
                  </button>

                  {onUploadFile && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-2.5 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-[#E63946]" />
                      <span>Open Any PDF / Image</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handlePrintColored}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-2.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-[#2A9D8F]" />
                    <span>{t.canvas.print} Colored Page</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenFlyout(null);
                      void handleDownloadPdf();
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-[#0F1E36] dark:text-slate-200" />
                    <span>Download PDF ({paperSize.toUpperCase()})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 text-[#E63946] text-xs font-bold flex items-center gap-2.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.canvas.reset} Sheet</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Loading & Error Overlays */}
        {loading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#FAF8F5]/80 dark:bg-[#0B1320]/80">
            <div className="px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 shadow-lg text-sm font-bold text-[#1E293B] dark:text-slate-100">
              Detecting black outlines &amp; preparing canvas...
            </div>
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-6">
            <div className="max-w-md px-5 py-4 rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 shadow-lg text-center">
              <p className="text-sm font-bold text-[#E63946]">{loadError}</p>
            </div>
          </div>
        )}

        {/* Compact Floating Top-Center Bar for Select / Multi-Select & Interactive Curve/Polygon Drafts */}
        {/* Full-Stage Canvas Wrapper (full-width centered above bottom dock on mobile; padded clear of left rail on md+) */}
        <div
          className={`w-full h-full min-w-0 min-h-0 flex items-center justify-center px-2.5 pt-2 pb-[calc(76px+env(safe-area-inset-bottom))] ${
            railExpanded
              ? 'md:pl-[74px] md:pr-5 md:py-4'
              : 'md:p-4'
          }`}
        >
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})`,
              transformOrigin: 'center center',
            }}
            className="transition-transform duration-75 ease-out relative inline-block max-w-full max-h-full"
          >
            <canvas
              ref={canvasRef}
              width={DEFAULT_CANVAS_W}
              height={DEFAULT_CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={() => {
                if (trimCursorRef.current) {
                  trimCursorRef.current = null;
                  redrawOverlay();
                }
              }}
              onDoubleClick={handleCanvasDoubleClick}
              className={`block ${
                hasContextSubBar
                  ? 'max-h-[calc(100dvh-176px-env(safe-area-inset-bottom))] md:max-h-[calc(100dvh-136px)]'
                  : 'max-h-[calc(100dvh-136px-env(safe-area-inset-bottom))] md:max-h-[calc(100dvh-94px)]'
              } max-w-full w-auto h-auto bg-white rounded-xl shadow-2xl border-2 border-[#CBD5E1] ${cursorClass}`}
            />

            {/* Dedicated Editable Vector Layer Overlay (Shapes, Arrows, Groups, Text, Stamps & Selection Box) */}
            <canvas
              ref={overlayCanvasRef}
              width={canvasDims.w}
              height={canvasDims.h}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full rounded-xl"
            />

            {/* Floating Quick Actions near Selected Vector Object(s): Merge (2+), Duplicate & Delete */}
            {actionsAnchor && selectedObjects.length > 0 && (
              <div
                data-studio-ui="true"
                onPointerDown={(e) => e.stopPropagation()}
                style={{
                  left: `${Math.max(14, Math.min(86, (actionsAnchor.x / canvasDims.w) * 100))}%`,
                  top: `${Math.max(8, Math.min(92, (actionsAnchor.y / canvasDims.h) * 100))}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-1.5"
              >
                {selectedObjects.length >= 2 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMergeSelected();
                    }}
                    aria-label="Merge selected shapes"
                    title="Merge selected shapes into one object (Ctrl+G)"
                    className="h-8 px-2.5 rounded-full bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-extrabold shadow-lg border-2 border-white flex items-center gap-1 transition-transform hover:scale-105 cursor-pointer whitespace-nowrap"
                  >
                    <Combine className="w-3.5 h-3.5" />
                    <span>Merge</span>
                  </button>
                )}
                {hasSelectedMergedGroup && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnmergeSelected();
                    }}
                    aria-label="Unmerge selected group"
                    title="Unmerge merged shapes back into individual shapes (Ctrl+Shift+G)"
                    className="h-8 px-2.5 rounded-full bg-[#FFB703] hover:bg-[#F59E0B] text-[#0F1E36] text-xs font-extrabold shadow-lg border-2 border-white flex items-center gap-1 transition-transform hover:scale-105 cursor-pointer whitespace-nowrap"
                  >
                    <Ungroup className="w-3.5 h-3.5" />
                    <span>Unmerge</span>
                  </button>
                )}
                {selectedFillableObjects.length > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleSelectedFillLock();
                    }}
                    aria-label={selectedFillLocked ? 'Unlock shape fill' : 'Lock shape fill'}
                    title={
                      selectedFillLocked
                        ? 'Fill Locked — click to unlock shape fill'
                        : 'Lock shape fill color'
                    }
                    className={`w-8 h-8 rounded-full shadow-lg border-2 border-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
                      selectedFillLocked
                        ? 'bg-[#FFB703] text-[#0F1E36]'
                        : 'bg-[#0F1E36] hover:bg-[#1E293B] text-white'
                    }`}
                  >
                    {selectedFillLocked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDuplicateSelected();
                  }}
                  aria-label="Duplicate selected item"
                  title="Duplicate selected item (Ctrl+D / Cmd+D)"
                  className="w-8 h-8 rounded-full bg-[#0F1E36] hover:bg-[#1E293B] text-white shadow-lg border-2 border-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSelected();
                  }}
                  aria-label="Delete selected item"
                  title="Delete selected item (Delete / Backspace)"
                  className="w-8 h-8 rounded-full bg-[#E63946] hover:bg-[#C92A37] text-white shadow-lg border-2 border-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Inline Floating Text Label Editor */}
            {textDraft && (
              <form
                data-studio-ui="true"
                onPointerDown={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                  e.preventDefault();
                  commitTextDraft(textDraft);
                }}
                style={{
                  left: `${Math.max(12, Math.min(88, (textDraft.x / canvasDims.w) * 100))}%`,
                  top: `${Math.max(8, Math.min(92, (textDraft.y / canvasDims.h) * 100))}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex items-center gap-1 p-1 rounded-xl bg-white/95 border-2 border-[#2A9D8F] shadow-xl"
              >
                <input
                  ref={textInputRef}
                  type="text"
                  value={textDraft.value}
                  onChange={(e) =>
                    setTextDraft((prev) => (prev ? { ...prev, value: e.target.value } : null))
                  }
                  placeholder="Type text..."
                  maxLength={80}
                  style={{ color }}
                  className="w-36 sm:w-44 px-2 py-1 text-sm font-extrabold bg-transparent focus:outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  aria-label="Add text label"
                  className="w-7 h-7 rounded-lg bg-[#2A9D8F] hover:bg-[#228579] text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTextDraft(null)}
                  aria-label="Cancel text label"
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Subtle Auto-Dismissing Lock Protection & Fill Feedback Toast */}
        {lockNotice && (
          <div
            role="status"
            aria-live="polite"
            data-studio-ui="true"
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute bottom-[calc(76px+env(safe-area-inset-bottom))] md:bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F1E36]/95 text-white border border-white/15 shadow-xl backdrop-blur-md text-xs font-bold whitespace-nowrap max-w-[calc(100%-32px)]"
          >
            {lockNotice.kind === 'info' ? (
              <Info className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#FFB703] shrink-0" />
            )}
            <span className="truncate">{lockNotice.message}</span>
            {lockNotice.kind !== 'info' && (
              <button
                type="button"
                onClick={() => {
                  if (lockNotice.kind === 'background') {
                    setLockBackground(false);
                  } else if (lockNotice.kind === 'color') {
                    setLockColoredAreas(false);
                  } else if (lockNotice.kind === 'shape-global') {
                    setLockShapeFills(false);
                  } else if (lockNotice.kind === 'shape-item' && lockNotice.objectId) {
                    handleUnlockShapeById(lockNotice.objectId);
                  }
                  setLockNotice(null);
                }}
                className="h-6 px-2 rounded-md bg-[#2A9D8F] hover:bg-[#228579] text-white text-[11px] font-extrabold cursor-pointer shrink-0"
              >
                Unlock
              </button>
            )}
          </div>
        )}

        {/* Quiet Floating Active Tool & Zoom Indicator (sits cleanly above mobile bottom dock, bottom-right on desktop) */}
        <button
          type="button"
          data-studio-ui="true"
          onClick={() => {
            setZoom(100);
            setPan({ x: 0, y: 0 });
          }}
          title="Reset zoom to fit screen"
          className="no-print absolute bottom-[calc(72px+env(safe-area-inset-bottom))] right-2.5 md:bottom-3 md:right-3 z-20 px-2 py-1 md:px-2.5 md:py-1.5 rounded-xl bg-[#0F1E36]/85 text-white text-[10px] md:text-[11px] font-bold tabular-nums backdrop-blur-md border border-white/10 hover:bg-[#0F1E36] transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <span>{activeToolLabel}</span>
          <span aria-hidden="true" className="opacity-50">
            ·
          </span>
          <span>{zoom}%</span>
        </button>

        {/* Compact Right-Edge Toggle Tab to Expand Coloring Pages Panel */}
        {availableSheets.length > 0 && !pagesPanelOpen && (
          <button
            type="button"
            data-studio-ui="true"
            onClick={() => setPagesPanelOpen(true)}
            aria-label="Open Coloring Pages panel"
            title="Open Coloring Pages panel"
            className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 pl-2 pr-1.5 py-3 rounded-l-xl bg-[#0F1E36]/95 hover:bg-[#192D4E] text-white border border-r-0 border-white/15 shadow-xl flex-col items-center gap-1.5 transition-colors cursor-pointer"
          >
            <PanelRightOpen className="w-4 h-4 text-[#FFB703]" />
            <span className="text-[10px] font-extrabold tracking-wide [writing-mode:vertical-rl] rotate-180">
              Pages
            </span>
          </button>
        )}
      </div>

      {/* Collapsible Right-Side Coloring Pages Panel (Desktop Docked Sidebar) */}
      {availableSheets.length > 0 && pagesPanelOpen && (
        <div className="hidden lg:flex w-[276px] xl:w-[300px] shrink-0 h-full">
          <StudioPagesPanel
            sheets={availableSheets}
            activeSheetId={sheet.id}
            isBlankCanvas={isBlankCanvas}
            locale={locale}
            t={t}
            onSelectSheet={handleRequestSelectSheet}
            onSelectBlankCanvas={handleRequestNewBlankPage}
            onClose={() => setPagesPanelOpen(false)}
          />
        </div>
      )}

      {/* Mobile & Tablet Slide-Over Coloring Pages Drawer */}
      {availableSheets.length > 0 && pagesPanelOpen && (
        <div
          data-studio-ui="true"
          className="fixed inset-0 z-40 lg:hidden flex justify-end"
        >
          <button
            type="button"
            aria-label="Close Coloring Pages drawer"
            onClick={() => setPagesPanelOpen(false)}
            className="flex-1 bg-[#0F1E36]/60 backdrop-blur-[1px] cursor-pointer"
          />
          <div className="w-[min(86vw,320px)] h-full shadow-2xl">
            <StudioPagesPanel
              sheets={availableSheets}
              activeSheetId={sheet.id}
              isBlankCanvas={isBlankCanvas}
              locale={locale}
              t={t}
              onSelectSheet={handleRequestSelectSheet}
              onSelectBlankCanvas={handleRequestNewBlankPage}
              onClose={() => setPagesPanelOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop Right-Side Display Ads Rail (only rendered when live AdSense unit is active) */}
      {Boolean(ADSENSE_CLIENT_ID && resolveAdUnitSlotId('color-online-sidebar')) && (
        <div
          data-studio-ui="true"
          className="no-print hidden xl:flex w-[320px] shrink-0 bg-[#FAF8F5] dark:bg-[#0F172A] border-l border-[#CBD5E1] dark:border-slate-800 p-4 flex-col items-center justify-center gap-4 overflow-y-auto"
        >
          <AdSlot slotId="color-online-sidebar" format="sidebar" />
        </div>
      )}
      </div>

      {/* Mobile & Tablet Bottom Display Ad Bar (only rendered when live AdSense unit is active) */}
      {Boolean(ADSENSE_CLIENT_ID && resolveAdUnitSlotId('color-online-bottom')) && (
        <div
          data-studio-ui="true"
          className="no-print lg:hidden shrink-0 bg-[#FAF8F5] dark:bg-[#0F172A] border-t border-[#CBD5E1] dark:border-slate-800 px-3 py-2"
        >
          <AdSlot slotId="color-online-bottom" format="compact" />
        </div>
      )}

      {/* Inline Confirmation Dialog when switching pages or starting a blank canvas with unsaved work */}
      {pendingSwitch && (
        <div
          data-studio-ui="true"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="page-switch-confirm-title"
          className="fixed inset-0 z-50 bg-[#0F1E36]/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <h3
                id="page-switch-confirm-title"
                className="text-base font-extrabold text-[#0F1E36] dark:text-white"
              >
                {pendingSwitch.kind === 'blank'
                  ? 'Start a fresh blank page?'
                  : `Switch to "${getText(pendingSwitch.sheet.title, locale)}"?`}
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                {pendingSwitch.kind === 'blank'
                  ? `Your current drawing and shapes will be cleared to open a clean white ${
                      paperSize === 'a4' ? 'A4' : 'US Letter'
                    } canvas.`
                  : 'Your current unsaved coloring and shapes will be cleared to load this coloring page.'}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingSwitch(null)}
                className="h-9 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold text-[#1E293B] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPendingSwitch}
                className="h-9 px-3.5 rounded-lg bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {pendingSwitch.kind === 'blank' ? (
                  <>
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>New Blank Page</span>
                  </>
                ) : (
                  <span>Load Page</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
