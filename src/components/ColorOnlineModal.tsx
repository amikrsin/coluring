import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  X,
  Undo2,
  Redo2,
  Download,
  Printer,
  ShieldCheck,
  FileDown,
  Upload,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Trash2,
  Combine,
  Ungroup,
  Copy,
  FilePlus2,
  Lock,
  Unlock,
  Info,
  FlipHorizontal2,
  LayoutGrid,
  Minus,
  Plus,
  Wrench,
  Sparkles,
  MoreHorizontal,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { ColoringSheet, Locale, PaperSize } from '../types';
import { TranslationDictionary, getText } from '../i18n/translations';
import { getLineArtDataUri } from '../data/line-art';
import {
  FillMode,
  GRADIENT_PRESETS,
  GradientFillConfig,
  buildCssGradient,
  buildEnclosedRegionMaskCanvas,
  buildInkMask,
  scanlineFloodFillWithLocks,
  scanlineGradientFloodFillWithLocks,
  stripNeutralInkFromPaintBase,
} from '../utils/flood-fill';
import {
  BrushStyle,
  LINE_COLOR_PRESETS,
  advanceRainbowHue,
  buildInkOverlayCanvas,
  drawTexturedBrushDab,
  drawTexturedBrushSegment,
  renderTintedLineOverlayCanvas,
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
import { StudioToolDock } from './StudioToolDock';
import { StudioColorDock } from './StudioColorDock';
import { ADSENSE_CLIENT_ID, resolveAdUnitSlotId } from '../config/adsense';

type ToolMode =
  | 'bucket'
  | 'brush'
  | 'highlighter'
  | 'eraser'
  | 'picker'
  | 'select'
  | 'trim'
  | VectorShapeKind
  | 'text'
  | 'stamp-heart'
  | 'stamp-star'
  | 'stamp-smiley'
  | 'stamp-sun'
  | 'stamp-check'
  | 'stamp-cross'
  | 'pan';

type WorksheetTool =
  | 'trim'
  | VectorShapeKind
  | 'text'
  | 'stamp-heart'
  | 'stamp-star'
  | 'stamp-smiley'
  | 'stamp-sun'
  | 'stamp-check'
  | 'stamp-cross';
type LineStyle = VectorLineStyle;
type FlyoutPanel = 'shapes' | 'stamps' | 'save' | 'more' | 'fill' | 'lines' | null;
type MobileDrawerTab = 'tools' | 'colors' | null;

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
  if (mode === 'stamp-heart') return 'heart';
  if (mode === 'stamp-star') return 'star';
  if (mode === 'stamp-smiley') return 'smiley';
  if (mode === 'stamp-sun') return 'sun';
  if (mode === 'stamp-check') return 'check';
  if (mode === 'stamp-cross') return 'cross';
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
    delete next.fillGradient;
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

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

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
  const lineArtCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const baseImageRef = useRef<ImageData | null>(null);
  const inkMaskRef = useRef<Uint8Array | null>(null);
  const historyRef = useRef<HistoryEntry[]>([]);
  const historyIndexRef = useRef<number>(-1);

  // Blank white drawing canvas state, Coloring Pages modal (collapsed by default) & unsaved switch confirmation
  const [localBlankMode, setLocalBlankMode] = useState<boolean>(Boolean(sheet.isBlankCanvas));
  const [blankNonce, setBlankNonce] = useState<number>(0);
  const [pendingSwitch, setPendingSwitch] = useState<
    { kind: 'blank' } | { kind: 'sheet'; sheet: ColoringSheet } | null
  >(null);
  const [pagesPanelOpen, setPagesPanelOpen] = useState<boolean>(false);
  const [mobileDrawer, setMobileDrawer] = useState<MobileDrawerTab>('tools');
  const [hasCanvasActivity, setHasCanvasActivity] = useState<boolean>(false);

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

  // Active tool & studio controls
  const [tool, setTool] = useState<ToolMode>(sheet.isBlankCanvas ? 'brush' : 'bucket');
  const [openFlyout, setOpenFlyout] = useState<FlyoutPanel>(null);

  const [fillMode, setFillMode] = useState<FillMode>('solid');
  const [gradientConfig, setGradientConfig] = useState<GradientFillConfig>({
    color1: GRADIENT_PRESETS[0].color1,
    color2: GRADIENT_PRESETS[0].color2,
    midStops: GRADIENT_PRESETS[0].midStops,
    direction: 'vertical',
    presetId: GRADIENT_PRESETS[0].id,
  });
  const [activeGradientStop, setActiveGradientStop] = useState<1 | 2>(1);

  const [brushStyle, setBrushStyle] = useState<BrushStyle>('soft');
  const [mirrorMode, setMirrorMode] = useState<boolean>(false);
  const [stayInsideLines, setStayInsideLines] = useState<boolean>(!Boolean(sheet.isBlankCanvas));
  const [showLines, setShowLines] = useState<boolean>(true);
  const [lineColor, setLineColor] = useState<string>('#000000');
  const [lineArtVersion, setLineArtVersion] = useState<number>(0);
  const [lineStyle, setLineStyle] = useState<LineStyle>('solid');
  const [color, setColor] = useState<string>('#E63946');
  const [brushSize, setBrushSize] = useState<number>(12);
  const tolerance = 48;
  const protectLines = true;
  // Background Lock (ON by default so accidental clicks on outside white space don't flood the page)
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

  const rainbowHueRef = useRef<number>(0);
  const previousDrawToolRef = useRef<{ tool: ToolMode; brushStyle: BrushStyle }>({
    tool: sheet.isBlankCanvas ? 'brush' : 'bucket',
    brushStyle: 'soft',
  });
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
      ctx.restore();
    },
    [brushStyle]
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

    // Subtle vertical symmetry guide when Mirror mode is ON (never baked into exports)
    if (mirrorMode) {
      ctx.save();
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(overlay.width / 2, 0);
      ctx.lineTo(overlay.width / 2, overlay.height);
      ctx.stroke();
      ctx.restore();
    }
  }, [tool, brushSize, color, lineStyle, mirrorMode]);

  useEffect(() => {
    vectorObjectsRef.current = vectorObjects;
    redrawOverlay();
  }, [vectorObjects, canvasDims, redrawOverlay]);

  useEffect(() => {
    selectedIdsRef.current = selectedIds;
    redrawOverlay();
  }, [selectedIds, redrawOverlay]);

  // Non-destructively render the tinted line-art overlay whenever sheet dimensions or lineColor change
  useEffect(() => {
    const lineCanvas = lineArtCanvasRef.current;
    if (!lineCanvas) return;
    renderTintedLineOverlayCanvas(lineCanvas, inkOverlayCanvasRef.current, lineColor);
  }, [canvasDims, lineColor, lineArtVersion]);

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
      if (next === 'picker' && tool !== 'picker') {
        previousDrawToolRef.current = { tool, brushStyle };
      } else if (next !== 'picker' && next !== 'pan') {
        previousDrawToolRef.current = { tool: next, brushStyle };
      }
      setTool(next);
      if (next !== 'bucket') {
        setOpenFlyout((prev) => (prev === 'fill' ? null : prev));
      }
      trimCursorRef.current = null;
      snapGuidesRef.current = null;
      marqueeRef.current = null;
      if (
        next === 'bucket' ||
        next === 'brush' ||
        next === 'highlighter' ||
        next === 'eraser' ||
        next === 'picker'
      ) {
        selectedIdsRef.current = [];
        setSelectedIds([]);
        setTextDraft(null);
      } else if (next === 'select') {
        setTextDraft(null);
      } else if (isWorksheetTool(next)) {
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
    [clearInteractiveDrafts, tool, brushStyle]
  );

  const selectBrushStyleTool = useCallback(
    (style: BrushStyle) => {
      setBrushStyle(style);
      setOpenFlyout(null);
      previousDrawToolRef.current = { tool: 'brush', brushStyle: style };
      selectTool('brush');
    },
    [selectTool]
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
      if (tool === 'bucket' && fillMode === 'gradient') {
        setGradientConfig((prev) => ({
          ...prev,
          color1: activeGradientStop === 1 ? normalized : prev.color1,
          color2: activeGradientStop === 2 ? normalized : prev.color2,
          midStops: undefined,
          presetId: undefined,
        }));
      }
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
    [tool, fillMode, activeGradientStop, selectTool, commitVectors]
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
      const clamped = Math.max(4, Math.min(60, Math.round(nextWidth)));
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

  const closePagesModal = useCallback(() => {
    setPagesPanelOpen(false);
  }, []);

  const startNewBlankPage = useCallback(() => {
    setPendingSwitch(null);
    setOpenFlyout(null);
    setMobileDrawer(null);
    closePagesModal();
    if (onNewBlankPage && !sheet.isBlankCanvas) {
      onNewBlankPage();
    } else {
      setLocalBlankMode(true);
      setBlankNonce((n) => n + 1);
    }
  }, [onNewBlankPage, sheet.isBlankCanvas, closePagesModal]);

  const applySheetSelection = useCallback(
    (nextSheet: ColoringSheet) => {
      setPendingSwitch(null);
      setOpenFlyout(null);
      setMobileDrawer(null);
      closePagesModal();
      setLocalBlankMode(false);
      if (onSelectSheet) {
        onSelectSheet(nextSheet);
      }
    },
    [onSelectSheet, closePagesModal]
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
        closePagesModal();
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
    [isBlankCanvas, sheet.id, closePagesModal, applySheetSelection]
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
        commitVectors([...vectorObjectsRef.current, created], [created.id]);
        setTool('select');
      }
    },
    [effectiveStrokeColor, textSize, commitVectors]
  );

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
      const mask = buildInkMask(initialData);
      inkMaskRef.current = mask;
      inkOverlayCanvasRef.current = buildInkOverlayCanvas(mask, w, h);
      brushClipMaskCanvasRef.current = null;

      // Separate neutral dark outlines onto the non-destructive top line-art layer so changing
      // line color or hiding lines never leaves dark halos or breaks flood-fill boundary detection.
      const paintBase = stripNeutralInkFromPaintBase(initialData, mask);
      ctx.putImageData(paintBase, 0, 0);
      baseImageRef.current = new ImageData(
        new Uint8ClampedArray(paintBase.data),
        w,
        h
      );

      setShowLines(true);
      setLineArtVersion((v) => v + 1);

      // Default "Stay Inside Lines" ON and Fill (Paint Bucket) active for coloring pages;
      // Default Brush active and Stay Inside Lines OFF for blank drawing canvases
      setStayInsideLines(!isBlankCanvas);
      if (isBlankCanvas) {
        setBrushStyle('soft');
        setTool('brush');
      } else {
        setTool('bucket');
      }
      setHasCanvasActivity(false);

      historyRef.current = [
        {
          imageData: new ImageData(new Uint8ClampedArray(paintBase.data), w, h),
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
    setHasCanvasActivity(false);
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

    if (
      openFlyout !== null &&
      (openFlyout === 'save' ||
        openFlyout === 'more' ||
        openFlyout === 'fill' ||
        window.innerWidth >= 768)
    ) {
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
    // Auto-close floating top menus / fill / lines & desktop popovers immediately on canvas touch
    if (
      openFlyout === 'save' ||
      openFlyout === 'more' ||
      openFlyout === 'fill' ||
      openFlyout === 'lines'
    ) {
      setOpenFlyout(null);
    } else if (
      openFlyout !== null &&
      typeof window !== 'undefined' &&
      window.innerWidth >= 768
    ) {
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
      return;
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

    // Eyedropper / Color Picker: sample composited pixel color & return to previous tool
    if (tool === 'picker') {
      const sx = Math.max(0, Math.min(canvas.width - 1, Math.round(pt.x)));
      const sy = Math.max(0, Math.min(canvas.height - 1, Math.round(pt.y)));
      const basePx = ctx.getImageData(sx, sy, 1, 1).data;
      let r = basePx[0];
      let g = basePx[1];
      let b = basePx[2];

      if (showLines && lineArtCanvasRef.current) {
        const lCtx = lineArtCanvasRef.current.getContext('2d', { willReadFrequently: true });
        if (lCtx) {
          const linePx = lCtx.getImageData(sx, sy, 1, 1).data;
          if (linePx[3] > 20) {
            const a = linePx[3] / 255;
            r = linePx[0] * a + r * (1 - a);
            g = linePx[1] * a + g * (1 - a);
            b = linePx[2] * a + b * (1 - a);
          }
        }
      }

      const overlay = overlayCanvasRef.current;
      if (overlay) {
        const oCtx = overlay.getContext('2d', { willReadFrequently: true });
        if (oCtx) {
          const ovPx = oCtx.getImageData(sx, sy, 1, 1).data;
          if (ovPx[3] > 20) {
            const a = ovPx[3] / 255;
            r = ovPx[0] * a + r * (1 - a);
            g = ovPx[1] * a + g * (1 - a);
            b = ovPx[2] * a + b * (1 - a);
          }
        }
      }

      const sampledHex = rgbToHex(r, g, b);
      selectColor(sampledHex);
      const prev = previousDrawToolRef.current;
      if (prev.tool === 'bucket' && fillMode === 'gradient') {
        setGradientConfig((curr) => ({
          ...curr,
          color1: activeGradientStop === 1 ? sampledHex : curr.color1,
          color2: activeGradientStop === 2 ? sampledHex : curr.color2,
          midStops: undefined,
          presetId: undefined,
        }));
      }
      showLockNotice('info', `Picked color ${sampledHex}`);
      if (prev.tool === 'brush') {
        setBrushStyle(prev.brushStyle);
        setTool('brush');
      } else {
        setTool(prev.tool === 'picker' ? 'brush' : prev.tool);
      }
      return;
    }

    // Dismiss untouched blank canvas hint on the very first stroke/action
    if (!hasCanvasActivity) {
      setHasCanvasActivity(true);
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
      // Smart Quick Manipulation: if a just-placed Stamp or Shape is currently selected,
      // grabbing its handles or body immediately moves/resizes/rotates it without switching tools!
      if (selectedIdsRef.current.length === 1) {
        const activeSelected = vectorObjectsRef.current.find(
          (o) => o.id === selectedIdsRef.current[0]
        );
        if (activeSelected) {
          const handle = hitTestSelectionHandle(pt, activeSelected, 20);
          if (handle === 'rotate') {
            activeTransformRef.current = {
              mode: 'rotate',
              id: activeSelected.id,
              orig: cloneVectorObject(activeSelected),
              moved: false,
            };
            setIsTransforming(true);
            setSelectCursor('grabbing');
            return;
          }
          if (handle) {
            activeTransformRef.current = {
              mode: 'resize',
              id: activeSelected.id,
              handle,
              orig: cloneVectorObject(activeSelected),
              moved: false,
            };
            setIsTransforming(true);
            setSelectCursor(
              handle === 'nw' || handle === 'se' ? 'nwse-resize' : 'nesw-resize'
            );
            return;
          }
          const hit = findTopmostVectorAt(pt, [activeSelected]);
          if (hit) {
            const origBounds = getCombinedWorldBounds([activeSelected]);
            if (origBounds) {
              activeTransformRef.current = {
                mode: 'move',
                startPt: pt,
                items: [{ id: activeSelected.id, orig: cloneVectorObject(activeSelected) }],
                origBounds,
                moved: false,
              };
              setIsTransforming(true);
              setSelectCursor('move');
              redrawOverlay();
              return;
            }
          }
        }
      }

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
      const activeGradient = fillMode === 'gradient' ? gradientConfig : undefined;

      // 1. Attach fill (solid or gradient) directly to the topmost closed vector shape (or merged shape) first,
      //    so fills stay locked to the shape on move/resize/rotate/duplicate with zero border gap.
      //    Respects both global Shape Fill Lock, per-shape fillLocked, and Colour Locking.
      const vectorFillResult = fillVectorAtPoint(
        vectorObjectsRef.current,
        pt,
        color,
        {
          lockShapeFills,
          lockColoredAreas,
        },
        activeGradient
      );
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
      const fillStatus = activeGradient
        ? scanlineGradientFloodFillWithLocks(
            imgData,
            pt.x,
            pt.y,
            activeGradient,
            tolerance,
            protectLines ? inkMaskRef.current : null,
            vectorMask,
            {
              lockBackground,
              lockColoredAreas,
              skipReapplyInk: true,
            }
          )
        : scanlineFloodFillWithLocks(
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
              skipReapplyInk: true,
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

    // Textured Brush (Pencil / Crayon / Marker / Brush / Rainbow / Glitter / Spray / Neon) + Optional Mirror & Stay Inside Lines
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

      const mirrorPt = { x: canvas.width - pt.x, y: pt.y };

      // Compute region clip mask when "Stay Inside Lines" is enabled (unions mirrored region too)
      if (stayInsideLines) {
        const buildMaskForPt = (targetPt: Point2D): HTMLCanvasElement | null => {
          let mask = buildVectorRegionMaskCanvas(
            vectorObjectsRef.current,
            targetPt,
            canvas.width,
            canvas.height
          );
          if (!mask) {
            const vectorMask = buildVectorBarrierMask(
              vectorObjectsRef.current,
              canvas.width,
              canvas.height
            );
            mask = buildEnclosedRegionMaskCanvas(
              baseData,
              targetPt.x,
              targetPt.y,
              tolerance,
              inkMaskRef.current,
              vectorMask
            );
          }
          return mask;
        };

        let clipMask = buildMaskForPt(pt);
        if (mirrorMode) {
          const mirrorMask = buildMaskForPt(mirrorPt);
          if (clipMask && mirrorMask) {
            const mCtx = clipMask.getContext('2d');
            if (mCtx) {
              mCtx.drawImage(mirrorMask, 0, 0);
            }
          } else if (!clipMask && mirrorMask) {
            clipMask = mirrorMask;
          }
        }
        brushClipMaskCanvasRef.current = clipMask;
      } else {
        brushClipMaskCanvasRef.current = null;
      }

      if (strokeCtx) {
        const drawOpts = { rainbowHue: rainbowHueRef.current };
        drawTexturedBrushDab(strokeCtx, pt, effectiveStrokeColor, brushSize, brushStyle, drawOpts);
        if (mirrorMode) {
          drawTexturedBrushDab(
            strokeCtx,
            mirrorPt,
            effectiveStrokeColor,
            brushSize,
            brushStyle,
            drawOpts
          );
        }
        compositeActiveBrushStroke(ctx);
      }
      return;
    }

    // Eraser (supports Mirror mode and captures strokeBaseRef for pinch-cancel)
    if (tool === 'eraser') {
      isDrawingRef.current = true;
      lastPtRef.current = pt;
      strokeBaseRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      if (mirrorMode) {
        ctx.beginPath();
        ctx.arc(canvas.width - pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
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

    // Active Select/Move/Resize/Rotate drag (works in Select mode and on immediate Stamp/Shape manipulation)
    if (activeTransformRef.current) {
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

    // Textured Brush + Mirror Symmetry + Real-time Region Clipping
    if (tool === 'brush' && lastPtRef.current && brushStrokeCanvasRef.current) {
      const strokeCtx = brushStrokeCanvasRef.current.getContext('2d');
      if (strokeCtx) {
        const dist = Math.hypot(
          rawPt.x - lastPtRef.current.x,
          rawPt.y - lastPtRef.current.y
        );
        const currentHue = rainbowHueRef.current;
        const drawOpts = { rainbowHue: currentHue };

        drawTexturedBrushSegment(
          strokeCtx,
          lastPtRef.current,
          rawPt,
          effectiveStrokeColor,
          brushSize,
          brushStyle,
          drawOpts
        );
        if (mirrorMode) {
          drawTexturedBrushSegment(
            strokeCtx,
            { x: canvas.width - lastPtRef.current.x, y: lastPtRef.current.y },
            { x: canvas.width - rawPt.x, y: rawPt.y },
            effectiveStrokeColor,
            brushSize,
            brushStyle,
            drawOpts
          );
        }
        if (brushStyle === 'rainbow') {
          rainbowHueRef.current = advanceRainbowHue(currentHue, dist);
        }
        compositeActiveBrushStroke(ctx);
      }
      lastPtRef.current = rawPt;
      return;
    }

    // Smooth Eraser (with optional Mirror symmetry)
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
      if (mirrorMode) {
        ctx.beginPath();
        ctx.moveTo(canvas.width - lastPtRef.current.x, lastPtRef.current.y);
        ctx.lineTo(canvas.width - rawPt.x, rawPt.y);
        ctx.stroke();
      }
      ctx.restore();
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
          commitVectors([...vectorObjectsRef.current, finalObj], [finalObj.id]);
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
      pushSnapshot(imgData);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 15 : -15;
    setZoom((z) => Math.max(50, Math.min(350, z + delta)));
  };

  // Composite coloring canvas + tinted top line-art layer + editable vector overlay for PNG, JPG, Print, and PDF
  const createCompositedCanvas = useCallback((): HTMLCanvasElement | null => {
    const base = canvasRef.current;
    if (!base) return null;
    const out = document.createElement('canvas');
    out.width = base.width;
    out.height = base.height;
    const ctx = out.getContext('2d');
    if (!ctx) return base;
    ctx.drawImage(base, 0, 0);
    if (showLines && lineArtCanvasRef.current) {
      ctx.drawImage(lineArtCanvasRef.current, 0, 0);
    }
    for (const obj of vectorObjectsRef.current) {
      drawWorksheetVectorObject(ctx, obj);
    }
    return out;
  }, [showLines]);

  const safeExportSheetId =
    sheet.id.replace(/[^a-z0-9_-]/gi, '-').replace(/-+/g, '-').slice(0, 64) || 'sheet';

  const handleSavePng = () => {
    const composite = createCompositedCanvas();
    if (!composite) return;
    const link = document.createElement('a');
    link.download = isBlankCanvas
      ? `clorzilla-blank-drawing.png`
      : `clorzilla-${safeExportSheetId}-colored.png`;
    link.href = createBrandedCanvasImageDataUrl(composite, 'image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleSaveJpg = () => {
    const composite = createCompositedCanvas();
    if (!composite) return;
    const link = document.createElement('a');
    link.download = isBlankCanvas
      ? `clorzilla-blank-drawing.jpg`
      : `clorzilla-${safeExportSheetId}-colored.jpg`;
    link.href = createBrandedCanvasImageDataUrl(composite, 'image/jpeg', 0.94);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadPdf = async () => {
    const hasLineEdits = !showLines || lineColor.toUpperCase() !== '#000000';
    const hasEdits =
      historyIndexRef.current > 0 ||
      vectorObjectsRef.current.length > 0 ||
      hasLineEdits;
    if (hasEdits || sheet.uploadedFile || isBlankCanvas) {
      const composite = createCompositedCanvas();
      if (composite) {
        await downloadCanvasAsBrandedPdf(
          composite,
          paperSize,
          isBlankCanvas
            ? `clorzilla-blank-drawing-${paperSize}.pdf`
            : `clorzilla-${safeExportSheetId}-${paperSize}.pdf`
        );
        return;
      }
    }
    if (!sheet.uploadedFile) {
      await downloadBrandedPdf(
        sheet.pdfUrls[paperSize],
        `clorzilla-${safeExportSheetId}-${paperSize}.pdf`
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

  const shapeLabels = useMemo(() => {
    const labels = {} as Record<VectorShapeKind, string>;
    (Object.keys(SHAPE_META) as VectorShapeKind[]).forEach((k) => {
      labels[k] = SHAPE_META[k].label;
    });
    return labels;
  }, []);

  const isLineGroupActive = isWorksheetTool(tool);
  const isShapeActive = isVectorShapeTool(tool) || tool === 'trim';
  const isStampActive = getStampKindFromTool(tool) !== null;
  const showNoFillOption = tool === 'bucket' || isShapeActive || selectedIds.length > 0;

  const selectedObjects =
    selectedIds.length > 0
      ? vectorObjects.filter((obj) => selectedIds.includes(obj.id))
      : [];
  const selectedFillableObjects = selectedObjects.filter((obj) => isClosedFillableObject(obj));
  const selectedFillLocked =
    selectedFillableObjects.length > 0 &&
    selectedFillableObjects.every((obj) => Boolean(obj.fillLocked));
  const hasSelectedMergedGroup = selectedObjects.some(
    (obj) => obj.kind === 'group' && Boolean(obj.children && obj.children.length > 0)
  );
  const actionsAnchor =
    selectedObjects.length > 0 && !isTransforming && !textDraft
      ? getFloatingActionsAnchor(selectedObjects, canvasDims.w, canvasDims.h)
      : null;

  const activeToolLabel =
    tool === 'bucket'
      ? 'Fill'
      : tool === 'brush'
      ? brushStyle === 'soft'
        ? 'Brush'
        : brushStyle.charAt(0).toUpperCase() + brushStyle.slice(1)
      : tool === 'eraser'
      ? 'Eraser'
      : tool === 'picker'
      ? 'Picker'
      : tool === 'select'
      ? 'Move'
      : tool === 'trim'
      ? 'Trim'
      : isVectorShapeTool(tool)
      ? SHAPE_META[tool].label
      : tool === 'text'
      ? 'Text'
      : isStampActive
      ? 'Stamps'
      : 'Draw';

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
      : tool === 'bucket' || tool === 'picker' || isLineGroupActive
      ? 'cursor-crosshair'
      : 'cursor-cell';

  const showBlankCanvasHint =
    !loading &&
    !loadError &&
    isBlankCanvas &&
    !hasCanvasActivity &&
    !canUndo &&
    vectorObjects.length === 0;

  const handleStudioSizeChange = (nextSize: number) => {
    if (tool === 'text') {
      handleTextSizeChange(Math.max(16, Math.min(64, nextSize + 12)));
    }
    handleLineWidthChange(nextSize, false);
  };

  const isCustomLineColor = lineColor.toUpperCase() !== '#000000';

  const handleSelectLineColor = (hex: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    setLineColor(hex.toUpperCase());
    if (!showLines) {
      setShowLines(true);
    }
  };

  const handleResetLineColor = () => {
    setLineColor('#000000');
    setShowLines(true);
  };

  const renderLinesPopover = (placement: 'desktop' | 'mobile') => (
    <div
      data-studio-ui="true"
      onPointerDown={(e) => e.stopPropagation()}
      className={
        placement === 'desktop'
          ? 'absolute right-0 top-[calc(100%+8px)] w-64 p-3 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl z-40 space-y-2.5'
          : `md:hidden fixed right-2 ${
              mobileDrawer !== null
                ? 'bottom-[calc(128px+env(safe-area-inset-bottom))]'
                : 'bottom-[calc(64px+env(safe-area-inset-bottom))]'
            } w-[min(276px,calc(100vw-16px))] p-3 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl z-40 space-y-2.5`
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded-full border border-black/20 dark:border-white/25 shrink-0"
            style={{ backgroundColor: showLines ? lineColor : 'transparent' }}
          />
          <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
            Lines Settings
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpenFlyout(null)}
          aria-label="Close lines settings"
          className="w-6 h-6 rounded-lg bg-[#F1F5F9] dark:bg-slate-800 text-[#64748B] hover:text-[#0F1E36] dark:hover:text-white flex items-center justify-center cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Show / Hide Outlines Toggle */}
      <button
        type="button"
        onClick={() => setShowLines((v) => !v)}
        aria-pressed={showLines}
        className={`w-full h-9 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
          showLines
            ? 'border-[#0F1E36]/20 bg-[#F8FAFC] text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100'
            : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          {showLines ? (
            <Eye className="w-3.5 h-3.5 text-[#2A9D8F]" />
          ) : (
            <EyeOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          )}
          <span>{showLines ? 'Show Lines' : 'Lines Hidden'}</span>
        </span>
        <span
          className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors ${
            showLines ? 'bg-[#2A9D8F] justify-end' : 'bg-slate-300 dark:bg-slate-600 justify-start'
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
        </span>
      </button>

      {/* Stay Inside Lines Toggle */}
      <button
        type="button"
        onClick={() => setStayInsideLines((v) => !v)}
        aria-pressed={stayInsideLines}
        className={`w-full h-9 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
          stayInsideLines
            ? 'border-[#2A9D8F]/40 bg-[#ECFDF5] text-[#0F766E] dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-300'
            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Stay Inside Lines</span>
        </span>
        <span
          className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors ${
            stayInsideLines
              ? 'bg-[#2A9D8F] justify-end'
              : 'bg-slate-300 dark:bg-slate-600 justify-start'
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
        </span>
      </button>

      {/* Line Color Presets & Custom Picker */}
      <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
            Line Color
          </span>
          <button
            type="button"
            onClick={handleResetLineColor}
            disabled={!isCustomLineColor && showLines}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold inline-flex items-center gap-1 transition-colors ${
              isCustomLineColor || !showLines
                ? 'bg-[#FFF7ED] text-[#EA580C] hover:bg-[#FFEDD5] dark:bg-orange-500/20 dark:text-orange-300 cursor-pointer'
                : 'text-[#94A3B8] dark:text-slate-600 cursor-default'
            }`}
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Reset to Black</span>
          </button>
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {LINE_COLOR_PRESETS.map((preset) => {
            const isSelected = showLines && lineColor.toUpperCase() === preset.hex.toUpperCase();
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectLineColor(preset.hex)}
                aria-label={`Line color: ${preset.name}`}
                title={`${preset.name} (${preset.hex})`}
                className={`relative w-8 h-8 mx-auto rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer ${
                  isSelected
                    ? 'border-[#F97316] scale-110 shadow-sm ring-2 ring-[#F97316]/30'
                    : 'border-black/15 dark:border-white/20 hover:scale-105'
                }`}
                style={{ backgroundColor: preset.hex }}
              >
                {isSelected && <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />}
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-2 h-8 px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 hover:border-[#F97316] transition-colors cursor-pointer">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold text-[#334155] dark:text-slate-200">
            <span
              className="w-4 h-4 rounded-full border border-black/20 shrink-0"
              style={{
                background:
                  'conic-gradient(#EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EC4899, #EF4444)',
              }}
            />
            <span>Custom Color</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/20"
              style={{ backgroundColor: lineColor }}
            />
            <span className="text-[10px] font-extrabold tabular-nums text-[#64748B] dark:text-slate-400">
              {lineColor.toUpperCase()}
            </span>
          </span>
          <input
            type="color"
            value={lineColor}
            onChange={(e) => handleSelectLineColor(e.target.value)}
            aria-label="Pick custom line color"
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${t.canvas.title}: ${title}`}
      className="fixed inset-0 z-50 bg-[#EAF0EE] dark:bg-[#0B1320] flex flex-col overflow-hidden"
    >
      {/* Hidden file picker for Upload PDF/Image */}
      {onUploadFile && (
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={handleLocalFileChange}
          className="hidden"
        />
      )}

      {/* Clean Single-Row Top Studio Toolbar (Zero Duplicates) */}
      <header
        data-studio-ui="true"
        className="h-14 px-2.5 sm:px-3.5 bg-white dark:bg-[#111C2D] text-[#0F1E36] dark:text-slate-100 border-b border-[#D8E2DF] dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 z-30 select-none"
      >
        {/* Left Group: Title (md+ only to prevent mobile truncation), PDF pager, Undo, Redo, Clear/Reset */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="hidden md:flex items-center gap-1.5 min-w-0 max-w-[180px] xl:max-w-[230px]">
            <span className="w-7 h-7 rounded-lg bg-[#FFF7ED] dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <h1
              title={title}
              className="text-xs sm:text-sm font-extrabold tracking-tight truncate text-[#0F1E36] dark:text-white"
            >
              {title}
            </h1>
          </div>

          {/* Undo, Redo, Clear/Reset */}
          <div className="flex items-center gap-0.5 bg-[#F1F5F9] dark:bg-slate-800 rounded-xl p-0.5 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              aria-label={t.canvas.undo}
              title={`${t.canvas.undo} (Ctrl+Z)`}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#334155] dark:text-slate-200 disabled:opacity-35 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              aria-label={t.canvas.redo}
              title={`${t.canvas.redo} (Ctrl+Shift+Z)`}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#334155] dark:text-slate-200 disabled:opacity-35 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Clear and reset page"
              title="Clear / Reset page"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] dark:text-slate-300 hover:bg-white hover:text-[#E63946] dark:hover:bg-slate-700 dark:hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {pdfTotalPages > 1 && (
            <div className="flex items-center gap-0.5 bg-[#F1F5F9] dark:bg-slate-800 rounded-lg px-1 py-0.5 text-xs font-bold shrink-0">
              <button
                type="button"
                disabled={pdfPage <= 1}
                onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                aria-label="Previous PDF page"
                className="p-0.5 disabled:opacity-35 hover:text-[#F97316] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums px-1 text-[11px]">
                {pdfPage}/{pdfTotalPages}
              </span>
              <button
                type="button"
                disabled={pdfPage >= pdfTotalPages}
                onClick={() => setPdfPage((p) => Math.min(pdfTotalPages, p + 1))}
                aria-label="Next PDF page"
                className="p-0.5 disabled:opacity-35 hover:text-[#F97316] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Center-Right Controls (Tablet & Desktop md+) */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {availableSheets.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOpenFlyout(null);
                setPagesPanelOpen((open) => !open);
              }}
              aria-expanded={pagesPanelOpen}
              className={`h-9 px-2.5 lg:px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                pagesPanelOpen
                  ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                  : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100 hover:border-[#FDBA74] hover:bg-[#FFF7ED]/50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Pages ({availableSheets.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRequestNewBlankPage}
            title="Start a fresh blank drawing sheet"
            className="h-9 px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#2A9D8F]" />
            <span className="hidden lg:inline">New Blank</span>
          </button>

          {onUploadFile && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload your own PDF or image to color"
              className="h-9 px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#CBD5E1] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#6366F1]" />
              <span className="hidden 2xl:inline">{t.hero.uploadShort}</span>
              <span className="hidden lg:inline 2xl:hidden">{t.hero.uploadShort}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMirrorMode((m) => !m)}
            aria-pressed={mirrorMode}
            title="Mirror symmetry drawing across the center line"
            className={`h-9 px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
              mirrorMode
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
            <span>Mirror</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenFlyout((prev) => (prev === 'lines' ? null : 'lines'))}
              aria-expanded={openFlyout === 'lines'}
              title="Show/Hide lines, Stay Inside Lines, and customize line color"
              className={`h-9 px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                openFlyout === 'lines'
                  ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300 shadow-xs'
                  : !showLines
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                  : stayInsideLines
                  ? 'border-[#2A9D8F] bg-[#ECFDF5] text-[#0F766E] dark:bg-teal-500/20 dark:text-teal-300 shadow-xs'
                  : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {showLines ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Lines</span>
              {showLines && isCustomLineColor && (
                <span
                  className="w-3 h-3 rounded-full border border-white/80 ring-1 ring-black/20 shrink-0"
                  style={{ backgroundColor: lineColor }}
                />
              )}
              <ChevronDown className="w-3 h-3 opacity-75 shrink-0" />
            </button>

            {openFlyout === 'lines' && renderLinesPopover('desktop')}
          </div>
        </div>

        {/* Right Primary Actions: Paired PDF/Print/JPG (xl+) | Save & Print + ... menu (<xl) + Close (X) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Desktop Wide Paired Export Buttons */}
          <div className="hidden xl:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              title="Download print-ready PDF"
              className="h-9 px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0F1E36] dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5 text-[#475569] dark:text-slate-300" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleSavePng}
              title="Save artwork as crisp PNG image"
              className="h-9 px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0F1E36] dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#F97316]" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={handlePrintColored}
              title="Print your artwork"
              className="h-9 px-2.5 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.canvas.print}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveJpg}
              title="Save artwork as JPG image"
              className="h-9 px-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.canvas.saveJpg}</span>
            </button>
          </div>

          {/* Compact Save & Print Orange Button (< xl) */}
          <div className="relative xl:hidden">
            <button
              type="button"
              onClick={() => setOpenFlyout((prev) => (prev === 'save' ? null : 'save'))}
              aria-expanded={openFlyout === 'save'}
              className="h-9 px-2.5 sm:px-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save &amp; Print</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-85 hidden sm:inline" />
            </button>

            {openFlyout === 'save' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute right-0 top-[calc(100%+8px)] w-44 p-1.5 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl z-40 space-y-1"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    handlePrintColored();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#2A9D8F]" />
                  <span>{t.canvas.print}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    handleSavePng();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-[#FFF7ED] dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#F97316]" />
                  <span>Download PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    handleSaveJpg();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-[#FFF7ED] dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#EA580C]" />
                  <span>Download JPG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    void handleDownloadPdf();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#2563EB]" />
                  <span>{t.card.downloadPdf}</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile "..." More Menu (Upload PDF/Image, New Blank Page, Download JPG, Download PDF) */}
          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() => setOpenFlyout((prev) => (prev === 'more' ? null : 'more'))}
              aria-expanded={openFlyout === 'more'}
              aria-label="More options"
              title="More options"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                openFlyout === 'more'
                  ? 'bg-[#FFF7ED] text-[#EA580C] border border-[#F97316]'
                  : 'bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#475569] dark:text-slate-200'
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {openFlyout === 'more' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute right-0 top-[calc(100%+8px)] w-52 p-1.5 rounded-2xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 shadow-2xl z-40 space-y-1"
              >
                {onUploadFile && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenFlyout(null);
                      fileInputRef.current?.click();
                    }}
                    className="w-full h-9 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[#6366F1]" />
                    <span>{t.hero.uploadShort}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    handleRequestNewBlankPage();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <FilePlus2 className="w-4 h-4 text-[#2A9D8F]" />
                  <span>New Blank Page</span>
                </button>
                <div className="my-1 border-t border-[#E2E8F0] dark:border-slate-800" />
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    handleSavePng();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-[#FFF7ED] dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#F97316]" />
                  <span>Download PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    handleSaveJpg();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-[#FFF7ED] dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#EA580C]" />
                  <span>Download JPG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenFlyout(null);
                    void handleDownloadPdf();
                  }}
                  className="w-full h-9 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs font-bold text-[#0F1E36] dark:text-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#2563EB]" />
                  <span>{t.card.downloadPdf}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.canvas.close}
            title={t.canvas.close}
            className="w-9 h-9 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-[#475569] dark:text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </header>

      {/* Main 3-Pane Studio Workspace: Left Tool Dock | Centered Mint-Gray Canvas Stage | Right Color & Size Dock */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Always-Visible Left Tool Dock (Desktop & Tablet md+) */}
        <StudioToolDock
          activeTool={tool}
          brushStyle={brushStyle}
          lineStyle={lineStyle}
          isShapeActive={isShapeActive}
          isStampActive={isStampActive}
          openSubFlyout={
            openFlyout === 'shapes' || openFlyout === 'stamps' ? openFlyout : null
          }
          vectorCount={vectorObjects.length}
          shapeGroups={SHAPE_GROUPS}
          shapeLabels={shapeLabels}
          variant="desktop"
          onSelectBrushStyle={selectBrushStyleTool}
          onSelectTool={(nextTool) => {
            setOpenFlyout(null);
            selectTool(nextTool as ToolMode);
          }}
          onToggleSubFlyout={(panel) => setOpenFlyout(panel)}
          onLineStyleChange={handleLineStyleChange}
        />

        {/* Spacious Mint-Gray Canvas Stage */}
        <div
          onPointerDownCapture={handleStagePointerDownCapture}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onWheel={handleWheel}
          className="relative flex-1 min-w-0 min-h-0 bg-[#EAF0EE] dark:bg-[#0B1320] overflow-hidden touch-none select-none flex items-center justify-center"
        >
          {/* Floating Minimal Action Pill ONLY for 2-Step Curve Bend or Click-Vertex Polygon */}
          {!loading && (activeDraftBanner === 'curve-bend' || activeDraftBanner === 'polygon') && (
            <div
              data-studio-ui="true"
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1E36]/95 text-white shadow-lg border border-white/10 text-xs font-bold whitespace-nowrap"
            >
              <span>
                {activeDraftBanner === 'curve-bend'
                  ? 'Drag anywhere to bend the curve'
                  : 'Click points to draw polygon'}
              </span>
              <button
                type="button"
                onClick={
                  activeDraftBanner === 'curve-bend' ? commitCurveDraft : commitPolygonDraft
                }
                className="h-6 px-2.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-[11px] font-extrabold cursor-pointer"
              >
                Finish
              </button>
              <button
                type="button"
                onClick={() => {
                  clearInteractiveDrafts();
                  redrawOverlay();
                }}
                className="h-6 px-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Loading & Error Overlays */}
          {loading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#EAF0EE]/85 dark:bg-[#0B1320]/85">
              <div className="px-5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-[#D8E2DF] dark:border-slate-700 shadow-lg text-sm font-bold text-[#1E293B] dark:text-slate-100">
                Preparing your drawing sheet...
              </div>
            </div>
          )}

          {loadError && (
            <div className="absolute inset-0 z-20 flex items-center justify-center p-6">
              <div className="max-w-md px-5 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 shadow-lg text-center">
                <p className="text-sm font-bold text-[#E63946]">{loadError}</p>
              </div>
            </div>
          )}

          {/* Large Centered White Drawing Sheet */}
          <div className="w-full h-full min-w-0 min-h-0 flex items-center justify-center p-2.5 sm:p-4 md:p-6">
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
                  mobileDrawer !== null
                    ? 'max-h-[calc(100dvh-204px-env(safe-area-inset-bottom))]'
                    : 'max-h-[calc(100dvh-134px-env(safe-area-inset-bottom))]'
                } md:max-h-[calc(100dvh-104px)] max-w-full w-auto h-auto bg-white rounded-xl shadow-[0_14px_42px_rgba(15,30,54,0.13)] ring-1 ring-[#D5DFDC] dark:ring-slate-700 ${cursorClass}`}
              />

              {/* Dedicated Non-Destructive Top Line-Art Overlay (Recolorable & Toggleable) */}
              <canvas
                ref={lineArtCanvasRef}
                width={canvasDims.w}
                height={canvasDims.h}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 w-full h-full rounded-xl transition-opacity duration-150 ${
                  showLines ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Dedicated Editable Vector Layer Overlay */}
              <canvas
                ref={overlayCanvasRef}
                width={canvasDims.w}
                height={canvasDims.h}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full rounded-xl"
              />

              {/* Centered Subtle Pill Hint on Untouched Blank Canvas */}
              {showBlankCanvasHint && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 z-10">
                  <div className="px-4 py-2 rounded-full bg-[#F8FAFC]/95 border border-[#E2E8F0] shadow-sm text-xs sm:text-sm font-bold text-[#64748B] text-center">
                    Pick a tool and a color, then start drawing!
                  </div>
                </div>
              )}

              {/* Floating Quick Actions near Selected Vector Object(s) */}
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
                      title="Merge selected shapes (Ctrl+G)"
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
                      title="Unmerge group (Ctrl+Shift+G)"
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
                          ? 'Fill Locked — click to unlock'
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
                    title="Duplicate (Ctrl+D)"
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
                    title="Delete (Backspace)"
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
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex items-center gap-1 p-1 rounded-xl bg-white/95 border-2 border-[#F97316] shadow-xl"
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
                    style={{ color: effectiveStrokeColor }}
                    className="w-36 sm:w-44 px-2 py-1 text-sm font-extrabold bg-transparent focus:outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    aria-label="Add text label"
                    className="w-7 h-7 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white flex items-center justify-center shrink-0 cursor-pointer"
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

          {/* Subtle Auto-Dismissing Feedback Toast */}
          {lockNotice && (
            <div
              role="status"
              aria-live="polite"
              data-studio-ui="true"
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1E36]/92 text-white border border-white/15 shadow-lg backdrop-blur-md text-xs font-bold whitespace-nowrap max-w-[calc(100%-32px)]"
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
                  className="h-6 px-2.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-[11px] font-extrabold cursor-pointer shrink-0"
                >
                  Unlock
                </button>
              )}
            </div>
          )}

          {/* Compact Floating Zoom Bar at Bottom-Right of Canvas: [ - | Fit | + ] */}
          <div
            data-studio-ui="true"
            onPointerDown={(e) => e.stopPropagation()}
            className="no-print absolute bottom-3 right-3 z-20 flex items-center rounded-xl bg-white/95 dark:bg-slate-900/95 text-[#0F1E36] dark:text-slate-100 border border-[#CBD5E1] dark:border-slate-700 shadow-md backdrop-blur-md overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(50, z - 25))}
              aria-label="Zoom out"
              title="Zoom out"
              className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(100);
                setPan({ x: 0, y: 0 });
              }}
              title="Fit page to screen"
              className="h-8 px-2.5 border-x border-[#E2E8F0] dark:border-slate-700 text-[11px] font-extrabold tabular-nums hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {zoom === 100 ? 'Fit' : `${zoom}%`}
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(350, z + 25))}
              aria-label="Zoom in"
              title="Zoom in"
              className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Always-Visible Right Color & Size Dock (Desktop & Tablet md+) */}
        <StudioColorDock
          color={color}
          brushSize={brushSize}
          isRainbowActive={tool === 'brush' && brushStyle === 'rainbow'}
          showNoFill={showNoFillOption}
          isFillToolActive={tool === 'bucket'}
          fillMode={fillMode}
          gradientConfig={gradientConfig}
          activeGradientStop={activeGradientStop}
          fillPopoverOpen={openFlyout === 'fill'}
          variant="desktop"
          onSelectColor={selectColor}
          onBrushSizeChange={handleStudioSizeChange}
          onBrushSizeCommit={commitSelectedStyleToHistory}
          onChangeFillMode={setFillMode}
          onChangeGradientConfig={setGradientConfig}
          onChangeActiveGradientStop={setActiveGradientStop}
          onToggleFillPopover={(open) => setOpenFlyout(open ? 'fill' : null)}
        />

        {/* Desktop Right-Side Display Ads Rail (only rendered when live AdSense unit is active) */}
        {Boolean(ADSENSE_CLIENT_ID && resolveAdUnitSlotId('color-online-sidebar')) && (
          <div
            data-studio-ui="true"
            className="no-print hidden 2xl:flex w-[320px] shrink-0 bg-[#F8FAFC] dark:bg-[#0F172A] border-l border-[#D8E2DF] dark:border-slate-800 p-4 flex-col items-center justify-center gap-4 overflow-y-auto"
          >
            <AdSlot slotId="color-online-sidebar" format="sidebar" />
          </div>
        )}
      </div>

      {/* Compact Mobile Bottom Tab + Single-Row Horizontal Slider ("Tape") Dock (< 768px, max ~128px) */}
      <div
        data-studio-ui="true"
        className="md:hidden w-full max-w-full overflow-hidden select-none shrink-0 bg-white dark:bg-[#111C2D] border-t border-[#D8E2DF] dark:border-slate-800 z-30 shadow-[0_-4px_16px_rgba(15,30,54,0.06)]"
      >
        {/* Single-Row Horizontal Tape Strip (ONLY rendered for active Tools or Colors & Size tab) */}
        {mobileDrawer !== null && (
          <div className="w-full min-w-0 border-b border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111C2D]">
            {mobileDrawer === 'tools' ? (
              <StudioToolDock
                activeTool={tool}
                brushStyle={brushStyle}
                lineStyle={lineStyle}
                isShapeActive={isShapeActive}
                isStampActive={isStampActive}
                openSubFlyout={
                  openFlyout === 'shapes' || openFlyout === 'stamps' ? openFlyout : null
                }
                vectorCount={vectorObjects.length}
                shapeGroups={SHAPE_GROUPS}
                shapeLabels={shapeLabels}
                variant="mobile"
                onSelectBrushStyle={(style) => {
                  selectBrushStyleTool(style);
                }}
                onSelectTool={(nextTool) => {
                  selectTool(nextTool as ToolMode);
                }}
                onToggleSubFlyout={(panel) => setOpenFlyout(panel)}
                onLineStyleChange={handleLineStyleChange}
                onCollapse={() => {
                  setOpenFlyout(null);
                  setMobileDrawer(null);
                }}
              />
            ) : (
              <StudioColorDock
                color={color}
                brushSize={brushSize}
                isRainbowActive={tool === 'brush' && brushStyle === 'rainbow'}
                showNoFill={showNoFillOption}
                isFillToolActive={tool === 'bucket'}
                fillMode={fillMode}
                gradientConfig={gradientConfig}
                activeGradientStop={activeGradientStop}
                fillPopoverOpen={openFlyout === 'fill'}
                variant="mobile"
                onSelectColor={selectColor}
                onBrushSizeChange={handleStudioSizeChange}
                onBrushSizeCommit={commitSelectedStyleToHistory}
                onChangeFillMode={setFillMode}
                onChangeGradientConfig={setGradientConfig}
                onChangeActiveGradientStop={setActiveGradientStop}
                onToggleFillPopover={(open) => setOpenFlyout(open ? 'fill' : null)}
                onCollapse={() => {
                  setOpenFlyout(null);
                  setMobileDrawer(null);
                }}
              />
            )}
          </div>
        )}

        {/* Compact 5-Tab Bottom Bar (44px+ touch targets, single row) */}
        <div className="px-1.5 pt-1 pb-[calc(6px+env(safe-area-inset-bottom))] grid grid-cols-5 gap-1">
          {/* 1) Tools Tab */}
          <button
            type="button"
            onClick={() => {
              setOpenFlyout(null);
              setMobileDrawer((prev) => (prev === 'tools' ? null : 'tools'));
            }}
            aria-expanded={mobileDrawer === 'tools'}
            className={`min-h-[46px] px-1 rounded-xl border text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileDrawer === 'tools'
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100'
            }`}
          >
            <Wrench className="w-4 h-4 text-[#F97316] shrink-0" />
            <span className="truncate max-w-full leading-none">{activeToolLabel}</span>
          </button>

          {/* 2) Colors & Size Tab */}
          <button
            type="button"
            onClick={() => {
              setOpenFlyout(null);
              setMobileDrawer((prev) => (prev === 'colors' ? null : 'colors'));
            }}
            aria-expanded={mobileDrawer === 'colors'}
            className={`min-h-[46px] px-1 rounded-xl border text-[10px] font-extrabold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileDrawer === 'colors'
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100'
            }`}
          >
            <span className="flex items-center gap-1">
              <span
                className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                style={{
                  background:
                    tool === 'bucket' && fillMode === 'gradient'
                      ? buildCssGradient(gradientConfig)
                      : tool === 'brush' && brushStyle === 'rainbow'
                      ? 'conic-gradient(#EF4444, #FACC15, #22C55E, #3B82F6, #A855F7, #EF4444)'
                      : color === 'transparent'
                      ? '#FFFFFF'
                      : color,
                }}
              />
            </span>
            <span className="tabular-nums leading-none">
              {tool === 'bucket' && fillMode === 'gradient' ? 'Grad' : `${brushSize}px`}
            </span>
          </button>

          {/* 3) Mirror Direct 1-Tap Toggle */}
          <button
            type="button"
            onClick={() => setMirrorMode((m) => !m)}
            aria-pressed={mirrorMode}
            aria-label="Toggle Mirror symmetry"
            title="Mirror symmetry"
            className={`min-h-[46px] px-1 rounded-xl border text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mirrorMode
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#475569] dark:text-slate-300'
            }`}
          >
            <FlipHorizontal2 className="w-4 h-4 shrink-0" />
            <span className="leading-none">Mirror</span>
          </button>

          {/* 4) Lines Popover Tab (Show/Hide Lines, Stay Inside Lines, Line Color) */}
          <button
            type="button"
            onClick={() => setOpenFlyout((prev) => (prev === 'lines' ? null : 'lines'))}
            aria-expanded={openFlyout === 'lines'}
            aria-label="Lines settings and line color"
            title="Lines settings & line color"
            className={`min-h-[46px] px-1 rounded-xl border text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              openFlyout === 'lines'
                ? 'border-[#F97316] bg-[#FFF7ED] text-[#EA580C] dark:bg-orange-500/20 dark:text-orange-300'
                : !showLines
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                : stayInsideLines
                ? 'border-[#2A9D8F] bg-[#ECFDF5] text-[#0F766E] dark:bg-teal-500/20 dark:text-teal-300'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#475569] dark:text-slate-300'
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              {showLines ? (
                <ShieldCheck className="w-4 h-4 shrink-0" />
              ) : (
                <EyeOff className="w-4 h-4 shrink-0" />
              )}
              {showLines && isCustomLineColor && (
                <span
                  className="absolute -top-0.5 -right-1.5 w-2.5 h-2.5 rounded-full border border-white ring-1 ring-black/20"
                  style={{ backgroundColor: lineColor }}
                />
              )}
            </span>
            <span className="leading-none">Lines</span>
          </button>

          {/* 5) Pages Picker Tab */}
          <button
            type="button"
            disabled={availableSheets.length === 0}
            onClick={() => {
              setOpenFlyout(null);
              setPagesPanelOpen(true);
            }}
            aria-label={`Browse ${availableSheets.length} Coloring Pages`}
            title="Coloring Pages"
            className="min-h-[46px] px-1 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F1E36] dark:text-slate-100 text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 disabled:opacity-40 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4 text-[#F97316] shrink-0" />
            <span className="leading-none">Pages</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile Floating Lines Popover (Never a Tall Drawer) */}
      {openFlyout === 'lines' && renderLinesPopover('mobile')}

      {/* Coloring Pages Modal (Collapsed by Default, Opened via "Pages (N)" Button) */}
      {availableSheets.length > 0 && pagesPanelOpen && (
        <div
          data-studio-ui="true"
          role="dialog"
          aria-modal="true"
          aria-label="Browse Coloring Pages"
          className="fixed inset-0 z-50 bg-[#0F1E36]/60 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-5"
          onClick={() => setPagesPanelOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl h-[min(88dvh,760px)]"
          >
            <StudioPagesPanel
              sheets={availableSheets}
              activeSheetId={sheet.id}
              isBlankCanvas={isBlankCanvas}
              locale={locale}
              t={t}
              variant="modal"
              onSelectSheet={handleRequestSelectSheet}
              onSelectBlankCanvas={handleRequestNewBlankPage}
              onClose={() => setPagesPanelOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Mobile & Tablet Bottom Display Ad Bar (only rendered when live AdSense unit is active) */}
      {Boolean(ADSENSE_CLIENT_ID && resolveAdUnitSlotId('color-online-bottom')) && (
        <div
          data-studio-ui="true"
          className="no-print lg:hidden shrink-0 bg-[#F8FAFC] dark:bg-[#0F172A] border-t border-[#CBD5E1] dark:border-slate-800 px-3 py-2"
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
                className="h-9 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold text-[#1E293B] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPendingSwitch}
                className="h-9 px-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {pendingSwitch.kind === 'blank' ? (
                  <>
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>New Blank</span>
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
