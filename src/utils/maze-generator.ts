import { PDFDocument } from 'pdf-lib';
import { Locale, PaperSize } from '../types';
import { getMazeLocalePack } from '../data/maze-i18n';
import { drawWrappedTitle } from './canvas-text';
import { canvasToPngBlob, clampCanvasDimensions } from './download-file';

export type MazeShape = 'rectangle' | 'circle' | 'triangle' | 'heart' | 'star';
export type MazeDifficulty = 'preschool' | 'kids' | 'challenge' | 'expert';
export type MazeAlgorithm = 'backtracker' | 'hunt-and-kill' | 'kruskal';
export type MazePlacement = 'top-bottom' | 'left-right' | 'edge-center';

export interface MazeWorksheetConfig {
  language: Locale;
  title: string;
  showNameDate: boolean;
  shape: MazeShape;
  difficulty: MazeDifficulty;
  algorithm: MazeAlgorithm;
  placement: MazePlacement;
  seed: number;
  showBorder: boolean;
  borderColor: string;
  borderWidth: number; // 0 to 6
  wallColor: string;
  wallThickness: number; // 1 to 6
  paperSize: PaperSize;
  includeAnswerKey: boolean;
}

export const DEFAULT_MAZE_CONFIG: MazeWorksheetConfig = {
  language: 'en',
  title: 'Maze Challenge',
  showNameDate: true,
  shape: 'rectangle',
  difficulty: 'kids',
  algorithm: 'backtracker',
  placement: 'top-bottom',
  seed: 42107,
  showBorder: true,
  borderColor: '#0F1E36',
  borderWidth: 2,
  wallColor: '#000000',
  wallThickness: 3,
  paperSize: 'letter',
  includeAnswerKey: true,
};

export type Dir = 'N' | 'E' | 'S' | 'W';

export interface MazeCell {
  col: number;
  row: number;
  active: boolean;
  /** True if wall is CLOSED on that side */
  walls: Record<Dir, boolean>;
}

export interface GeneratedMaze {
  cols: number;
  rows: number;
  cells: MazeCell[][];
  activeCount: number;
  start: { col: number; row: number; entryDir: Dir };
  finish: { col: number; row: number; exitDir: Dir | null }; // null when center interior finish
  solution: { col: number; row: number }[];
}

const DIRS: { dir: Dir; dc: number; dr: number; opp: Dir }[] = [
  { dir: 'N', dc: 0, dr: -1, opp: 'S' },
  { dir: 'E', dc: 1, dr: 0, opp: 'W' },
  { dir: 'S', dc: 0, dr: 1, opp: 'N' },
  { dir: 'W', dc: -1, dr: 0, opp: 'E' },
];

function createRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(arr: T[], rand: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function getGridDimensions(
  shape: MazeShape,
  difficulty: MazeDifficulty
): { cols: number; rows: number } {
  if (shape === 'rectangle') {
    switch (difficulty) {
      case 'preschool':
        return { cols: 9, rows: 11 };
      case 'kids':
        return { cols: 15, rows: 19 };
      case 'challenge':
        return { cols: 21, rows: 27 };
      case 'expert':
        return { cols: 29, rows: 35 };
    }
  }
  // Symmetric odd-sized grids keep Circle, Triangle, Heart, and Star centered & crisp
  switch (difficulty) {
    case 'preschool':
      return { cols: 11, rows: 11 };
    case 'kids':
      return { cols: 17, rows: 17 };
    case 'challenge':
      return { cols: 23, rows: 23 };
    case 'expert':
      return { cols: 31, rows: 31 };
  }
}

function isInsideShape(
  shape: MazeShape,
  col: number,
  row: number,
  cols: number,
  rows: number
): boolean {
  if (shape === 'rectangle') return true;

  const nx = ((col + 0.5) / cols) * 2 - 1; // [-1, 1]
  const ny = ((row + 0.5) / rows) * 2 - 1; // [-1, 1]

  if (shape === 'circle') {
    return nx * nx + ny * ny <= 0.96 * 0.96;
  }

  if (shape === 'triangle') {
    // Upright equilateral-style triangle with a slight apex cushion for clean top connectivity
    const t = (ny + 0.94) / 1.88; // 0 at top, 1 at bottom
    if (t < 0 || t > 1) return false;
    const halfWidth = 0.08 + 0.9 * t;
    return Math.abs(nx) <= halfWidth;
  }

  if (shape === 'heart') {
    // Classic smooth heart implicit curve: (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
    const x = nx * 1.24;
    const y = -(ny + 0.1) * 1.28;
    const a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y <= 0.02;
  }

  if (shape === 'star') {
    // 5-pointed star pointing straight up
    const dist = Math.hypot(nx, ny);
    if (dist < 0.001) return true;
    // Angle with 0 at top (0, -1)
    const rawAngle = Math.atan2(nx, -ny);
    const sector = (Math.PI * 2) / 5;
    const wrapped = ((rawAngle % sector) + sector) % sector;
    const phi = Math.abs(wrapped - sector / 2); // 0 at valley, sector/2 at outer tip
    const halfSector = sector / 2;
    const outerR = 0.98;
    const innerR = 0.45;
    // Exact straight-edge polar interpolation between tip (outerR at halfSector) and valley (innerR at 0)
    // Using ray intersection with segment from (innerR, 0) to (outerR*cos(halfSector), outerR*sin(halfSector))
    const x1 = innerR;
    const y1 = 0;
    const x2 = outerR * Math.cos(halfSector);
    const y2 = outerR * Math.sin(halfSector);
    const dx = Math.cos(phi);
    const dy = Math.sin(phi);
    const denom = dx * (y2 - y1) - dy * (x2 - x1);
    if (Math.abs(denom) < 1e-6) return dist <= outerR;
    const edgeR = (x1 * y2 - y1 * x2) / denom;
    return dist <= edgeR + 0.03;
  }

  return true;
}

/**
 * Keeps only the largest 4-connected component of active cells so every shape mask
 * produces a 100% connected, fully solvable maze with zero isolated islands.
 */
function keepLargestConnectedMask(mask: boolean[][], cols: number, rows: number): boolean[][] {
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  let bestComponent: [number, number][] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!mask[r][c] || visited[r][c]) continue;
      const comp: [number, number][] = [];
      const queue: [number, number][] = [[c, r]];
      visited[r][c] = true;

      for (let q = 0; q < queue.length; q++) {
        const [cc, rr] = queue[q];
        comp.push([cc, rr]);
        for (const d of DIRS) {
          const nc = cc + d.dc;
          const nr = rr + d.dr;
          if (
            nc >= 0 &&
            nc < cols &&
            nr >= 0 &&
            nr < rows &&
            mask[nr][nc] &&
            !visited[nr][nc]
          ) {
            visited[nr][nc] = true;
            queue.push([nc, nr]);
          }
        }
      }

      if (comp.length > bestComponent.length) {
        bestComponent = comp;
      }
    }
  }

  const clean: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const [c, r] of bestComponent) {
    clean[r][c] = true;
  }
  return clean;
}

function bfsDistancesAndParents(
  cells: MazeCell[][],
  cols: number,
  rows: number,
  startC: number,
  startR: number
): {
  dist: number[][];
  parent: ({ col: number; row: number } | null)[][];
} {
  const dist: number[][] = Array.from({ length: rows }, () => Array(cols).fill(-1));
  const parent: ({ col: number; row: number } | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null)
  );
  const queue: [number, number][] = [[startC, startR]];
  dist[startR][startC] = 0;

  for (let i = 0; i < queue.length; i++) {
    const [c, r] = queue[i];
    const cell = cells[r][c];
    for (const d of DIRS) {
      if (cell.walls[d.dir]) continue;
      const nc = c + d.dc;
      const nr = r + d.dr;
      if (
        nc >= 0 &&
        nc < cols &&
        nr >= 0 &&
        nr < rows &&
        cells[nr][nc].active &&
        dist[nr][nc] === -1
      ) {
        dist[nr][nc] = dist[r][c] + 1;
        parent[nr][nc] = { col: c, row: r };
        queue.push([nc, nr]);
      }
    }
  }
  return { dist, parent };
}

function reconstructPath(
  parent: ({ col: number; row: number } | null)[][],
  endC: number,
  endR: number
): { col: number; row: number }[] {
  const path: { col: number; row: number }[] = [];
  let cur: { col: number; row: number } | null = { col: endC, row: endR };
  let guard = 0;
  while (cur && guard < 10000) {
    path.push(cur);
    cur = parent[cur.row][cur.col];
    guard++;
  }
  path.reverse();
  return path;
}

/**
 * Generates a guaranteed 100% solvable, connected maze for the chosen shape,
 * difficulty, algorithm, start/finish placement, and deterministic seed.
 */
export function generateMaze(config: MazeWorksheetConfig): GeneratedMaze {
  const { cols, rows } = getGridDimensions(config.shape, config.difficulty);
  const rand = createRng(
    (config.seed ^
      (config.shape.length * 7919) ^
      (config.difficulty.length * 104729) ^
      (config.algorithm.length * 15485863)) >>>
      0
  );

  // 1. Build clean connected shape mask
  const rawMask: boolean[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => isInsideShape(config.shape, c, r, cols, rows))
  );
  const mask = keepLargestConnectedMask(rawMask, cols, rows);

  // 2. Initialize grid cells (all walls closed initially)
  const cells: MazeCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      col: c,
      row: r,
      active: mask[r][c],
      walls: { N: true, E: true, S: true, W: true },
    }))
  );

  const activeCells: { col: number; row: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (cells[r][c].active) activeCells.push({ col: c, row: r });
    }
  }

  const carve = (c1: number, r1: number, c2: number, r2: number, dir: Dir, opp: Dir) => {
    cells[r1][c1].walls[dir] = false;
    cells[r2][c2].walls[opp] = false;
  };

  // 3. Carve spanning tree with selected algorithm
  if (activeCells.length > 0) {
    if (config.algorithm === 'backtracker') {
      // Iterative Recursive Backtracker (Winding Paths)
      const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
      const startSeed = activeCells[Math.floor(rand() * activeCells.length)];
      const stack: [number, number][] = [[startSeed.col, startSeed.row]];
      visited[startSeed.row][startSeed.col] = true;

      while (stack.length > 0) {
        const [c, r] = stack[stack.length - 1];
        const unvisitedNeighbors: typeof DIRS = [];
        for (const d of DIRS) {
          const nc = c + d.dc;
          const nr = r + d.dr;
          if (
            nc >= 0 &&
            nc < cols &&
            nr >= 0 &&
            nr < rows &&
            cells[nr][nc].active &&
            !visited[nr][nc]
          ) {
            unvisitedNeighbors.push(d);
          }
        }
        if (unvisitedNeighbors.length > 0) {
          const pick = unvisitedNeighbors[Math.floor(rand() * unvisitedNeighbors.length)];
          const nc = c + pick.dc;
          const nr = r + pick.dr;
          carve(c, r, nc, nr, pick.dir, pick.opp);
          visited[nr][nc] = true;
          stack.push([nc, nr]);
        } else {
          stack.pop();
        }
      }
    } else if (config.algorithm === 'hunt-and-kill') {
      // Hunt-and-Kill (Long Corridors)
      const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
      const huntSeed = activeCells[Math.floor(rand() * activeCells.length)];
      let curCol: number = huntSeed.col;
      let curRow: number = huntSeed.row;
      let hasCur = true;
      visited[curRow][curCol] = true;

      while (hasCur) {
        const unvisitedNeighbors: typeof DIRS = [];
        for (const d of DIRS) {
          const nc = curCol + d.dc;
          const nr = curRow + d.dr;
          if (
            nc >= 0 &&
            nc < cols &&
            nr >= 0 &&
            nr < rows &&
            cells[nr][nc].active &&
            !visited[nr][nc]
          ) {
            unvisitedNeighbors.push(d);
          }
        }

        if (unvisitedNeighbors.length > 0) {
          const pick = unvisitedNeighbors[Math.floor(rand() * unvisitedNeighbors.length)];
          const nc = curCol + pick.dc;
          const nr = curRow + pick.dr;
          carve(curCol, curRow, nc, nr, pick.dir, pick.opp);
          visited[nr][nc] = true;
          curCol = nc;
          curRow = nr;
        } else {
          // Hunt phase: scan for first unvisited active cell adjacent to a visited cell
          hasCur = false;
          outerHunt: for (let hr = 0; hr < rows; hr++) {
            for (let hc = 0; hc < cols; hc++) {
              if (!cells[hr][hc].active || visited[hr][hc]) continue;
              const visitedAdj: typeof DIRS = [];
              for (const d of DIRS) {
                const nc = hc + d.dc;
                const nr = hr + d.dr;
                if (
                  nc >= 0 &&
                  nc < cols &&
                  nr >= 0 &&
                  nr < rows &&
                  cells[nr][nc].active &&
                  visited[nr][nc]
                ) {
                  visitedAdj.push(d);
                }
              }
              if (visitedAdj.length > 0) {
                const pick = visitedAdj[Math.floor(rand() * visitedAdj.length)];
                const nc = hc + pick.dc;
                const nr = hr + pick.dr;
                carve(hc, hr, nc, nr, pick.dir, pick.opp);
                visited[hr][hc] = true;
                curCol = hc;
                curRow = hr;
                hasCur = true;
                break outerHunt;
              }
            }
          }
        }
      }
    } else {
      // Randomized Kruskal's Algorithm (Branching)
      const parentUF = new Int32Array(cols * rows);
      for (let i = 0; i < parentUF.length; i++) parentUF[i] = i;
      const find = (x: number): number => {
        let root = x;
        while (parentUF[root] !== root) root = parentUF[root];
        let curr = x;
        while (curr !== root) {
          const next = parentUF[curr];
          parentUF[curr] = root;
          curr = next;
        }
        return root;
      };
      const union = (a: number, b: number): boolean => {
        const ra = find(a);
        const rb = find(b);
        if (ra === rb) return false;
        parentUF[ra] = rb;
        return true;
      };

      const edges: { c1: number; r1: number; c2: number; r2: number; dir: Dir; opp: Dir }[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!cells[r][c].active) continue;
          if (c + 1 < cols && cells[r][c + 1].active) {
            edges.push({ c1: c, r1: r, c2: c + 1, r2: r, dir: 'E', opp: 'W' });
          }
          if (r + 1 < rows && cells[r + 1][c].active) {
            edges.push({ c1: c, r1: r, c2: c, r2: r + 1, dir: 'S', opp: 'N' });
          }
        }
      }

      shuffleInPlace(edges, rand);
      for (const e of edges) {
        if (union(e.r1 * cols + e.c1, e.r2 * cols + e.c2)) {
          carve(e.c1, e.r1, e.c2, e.r2, e.dir, e.opp);
        }
      }
    }
  }

  // 4. Select Start & Finish cells + open clean boundary openings
  const isExposedDir = (c: number, r: number, dir: Dir): boolean => {
    const d = DIRS.find((x) => x.dir === dir)!;
    const nc = c + d.dc;
    const nr = r + d.dr;
    return nc < 0 || nc >= cols || nr < 0 || nr >= rows || !cells[nr][nc].active;
  };

  let startCell = activeCells[0] || { col: 0, row: 0 };
  let startEntryDir: Dir = 'N';
  let finishCell = activeCells[activeCells.length - 1] || { col: 0, row: 0 };
  let finishExitDir: Dir | null = 'S';

  const effectivePlacement: MazePlacement =
    config.placement === 'edge-center' ? 'edge-center' : config.placement;

  if (effectivePlacement === 'top-bottom') {
    // Top-exposed candidates near the top row; bottom-exposed candidates near the bottom row
    const minRow = Math.min(...activeCells.map((p) => p.row));
    const maxRow = Math.max(...activeCells.map((p) => p.row));
    const topCandidates = activeCells.filter(
      (p) => p.row <= minRow + 1 && isExposedDir(p.col, p.row, 'N')
    );
    const bottomCandidates = activeCells.filter(
      (p) => p.row >= maxRow - 1 && isExposedDir(p.col, p.row, 'S')
    );

    const topPool = topCandidates.length > 0 ? topCandidates : [activeCells[0]];
    const bottomPool =
      bottomCandidates.length > 0 ? bottomCandidates : [activeCells[activeCells.length - 1]];

    // Prefer top cell closest to upper-left/center depending on shape, then maximize BFS path length to bottom!
    const centerC = (cols - 1) / 2;
    topPool.sort((a, b) => {
      if (a.row !== b.row) return a.row - b.row;
      // For rectangle, slightly favor left-of-center; for symmetric shapes (heart/star/triangle/circle), favor clean top edge
      const targetC = config.shape === 'rectangle' ? cols * 0.25 : centerC;
      return Math.abs(a.col - targetC) - Math.abs(b.col - targetC);
    });
    startCell = topPool[0];
    startEntryDir = 'N';

    const { dist } = bfsDistancesAndParents(cells, cols, rows, startCell.col, startCell.row);
    let bestBottom = bottomPool[0];
    let bestScore = -1;
    for (const cand of bottomPool) {
      if (cand.col === startCell.col && cand.row === startCell.row) continue;
      const d = dist[cand.row][cand.col];
      if (d > bestScore) {
        bestScore = d;
        bestBottom = cand;
      }
    }
    finishCell = bestBottom;
    finishExitDir = 'S';
  } else if (effectivePlacement === 'left-right') {
    const minCol = Math.min(...activeCells.map((p) => p.col));
    const maxCol = Math.max(...activeCells.map((p) => p.col));
    const leftCandidates = activeCells.filter(
      (p) => p.col <= minCol + 1 && isExposedDir(p.col, p.row, 'W')
    );
    const rightCandidates = activeCells.filter(
      (p) => p.col >= maxCol - 1 && isExposedDir(p.col, p.row, 'E')
    );

    const leftPool = leftCandidates.length > 0 ? leftCandidates : [activeCells[0]];
    const rightPool =
      rightCandidates.length > 0 ? rightCandidates : [activeCells[activeCells.length - 1]];

    const centerR = (rows - 1) / 2;
    leftPool.sort((a, b) => {
      if (a.col !== b.col) return a.col - b.col;
      return Math.abs(a.row - centerR) - Math.abs(b.row - centerR);
    });
    startCell = leftPool[0];
    startEntryDir = 'W';

    const { dist } = bfsDistancesAndParents(cells, cols, rows, startCell.col, startCell.row);
    let bestRight = rightPool[0];
    let bestScore = -1;
    for (const cand of rightPool) {
      if (cand.col === startCell.col && cand.row === startCell.row) continue;
      const d = dist[cand.row][cand.col];
      if (d > bestScore) {
        bestScore = d;
        bestRight = cand;
      }
    }
    finishCell = bestRight;
    finishExitDir = 'E';
  } else {
    // Edge to Center (ideal for Circle, works cleanly on any shape!)
    const centerC = (cols - 1) / 2;
    const centerR = (rows - 1) / 2;

    // Pick center-most active cell as Finish
    let bestCenter = activeCells[0];
    let bestCenterDist = Infinity;
    for (const p of activeCells) {
      const d = Math.hypot(p.col - centerC, p.row - centerR);
      if (d < bestCenterDist) {
        bestCenterDist = d;
        bestCenter = p;
      }
    }
    finishCell = bestCenter;
    finishExitDir = null;

    // Pick top-edge exposed cell near top center as Start
    const minRow = Math.min(...activeCells.map((p) => p.row));
    const topCandidates = activeCells.filter(
      (p) => p.row <= minRow + 1 && isExposedDir(p.col, p.row, 'N')
    );
    if (topCandidates.length > 0) {
      topCandidates.sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        return Math.abs(a.col - centerC) - Math.abs(b.col - centerC);
      });
      startCell = topCandidates[0];
      startEntryDir = 'N';
    } else {
      startCell = activeCells[0];
      startEntryDir = 'N';
    }
  }

  // Open outer entry/exit walls on Start and Finish
  cells[startCell.row][startCell.col].walls[startEntryDir] = false;
  if (finishExitDir) {
    cells[finishCell.row][finishCell.col].walls[finishExitDir] = false;
  }

  // 5. Compute exact guaranteed BFS solution path from Start to Finish
  const { parent } = bfsDistancesAndParents(cells, cols, rows, startCell.col, startCell.row);
  const solution = reconstructPath(parent, finishCell.col, finishCell.row);

  return {
    cols,
    rows,
    cells,
    activeCount: activeCells.length,
    start: { col: startCell.col, row: startCell.row, entryDir: startEntryDir },
    finish: { col: finishCell.col, row: finishCell.row, exitDir: finishExitDir },
    solution,
  };
}

export interface MazePaperMetrics {
  widthPt: number;
  heightPt: number;
  widthPx300: number;
  heightPx300: number;
}

export function getMazePaperMetrics(paperSize: PaperSize): MazePaperMetrics {
  if (paperSize === 'a4') {
    return { widthPt: 595.28, heightPt: 841.89, widthPx300: 2480, heightPx300: 3508 };
  }
  return { widthPt: 612, heightPt: 792, widthPx300: 2550, heightPx300: 3300 };
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string,
  shaftW: number,
  headLen: number
) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = shaftW;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Shaft stops slightly behind tip so tip stays crisp
  const shaftEndX = toX - Math.cos(angle) * (headLen * 0.65);
  const shaftEndY = toY - Math.sin(angle) * (headLen * 0.65);
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(shaftEndX, shaftEndY);
  ctx.stroke();

  // Solid triangular arrowhead
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headLen * Math.cos(angle - Math.PI / 6),
    toY - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headLen * Math.cos(angle + Math.PI / 6),
    toY - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Renders the printable maze worksheet (or its Answer Key) onto any canvas at any resolution.
 * Used identically for the live preview AND full 300 DPI PDF/Print output.
 */
export function renderMazePageToCanvas(
  canvas: HTMLCanvasElement,
  maze: GeneratedMaze,
  config: MazeWorksheetConfig,
  showAnswerKey: boolean,
  targetLongSidePx: number
): void {
  const metrics = getMazePaperMetrics(config.paperSize);
  const aspect = metrics.widthPx300 / metrics.heightPx300;
  const clamped = clampCanvasDimensions(
    Math.round(targetLongSidePx * aspect),
    Math.round(targetLongSidePx)
  );
  const w = clamped.width;
  const h = clamped.height;

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const s = h / metrics.heightPx300;
  const u = (metrics.heightPx300 / 3300) * s; // normalized against US Letter 3300px height

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // 1. Optional Page Border
  const borderInset = Math.round(92 * u);
  if (config.showBorder && config.borderWidth > 0) {
    const bw = Math.max(1, config.borderWidth * 3.2 * u);
    const radius = Math.round(28 * u);
    ctx.save();
    ctx.strokeStyle = config.borderColor || '#0F1E36';
    ctx.lineWidth = bw;
    ctx.beginPath();
    ctx.roundRect(
      borderInset,
      borderInset,
      w - borderInset * 2,
      h - borderInset * 2,
      radius
    );
    ctx.stroke();
    ctx.restore();
  }

  const marginX = Math.round(180 * u);
  let cursorY = Math.round(170 * u);
  const contentW = w - marginX * 2;

  const printed = getMazeLocalePack(config.language || 'en').printed;

  // 2. Optional Name & Date lines
  if (config.showNameDate) {
    const labelSize = Math.round(42 * u);
    ctx.font = `700 ${labelSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#1E293B';
    ctx.textBaseline = 'alphabetic';

    const nameLabel = printed.nameLabel;
    const dateLabel = printed.dateLabel;
    const nameLabelW = ctx.measureText(nameLabel).width;
    const dateLabelW = ctx.measureText(dateLabel).width;

    const lineY = cursorY + Math.round(44 * u);
    const dateBlockW = Math.round(contentW * 0.3);
    const gapBetween = Math.round(64 * u);
    const nameLineStart = marginX + nameLabelW + Math.round(20 * u);
    const nameLineEnd = marginX + contentW - dateBlockW - gapBetween;
    const dateStart = marginX + contentW - dateBlockW;
    const dateLineStart = dateStart + dateLabelW + Math.round(20 * u);
    const dateLineEnd = marginX + contentW;

    ctx.textAlign = 'left';
    ctx.fillText(nameLabel, marginX, lineY);
    ctx.fillText(dateLabel, dateStart, lineY);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = Math.max(1, 2.8 * u);
    ctx.beginPath();
    ctx.moveTo(nameLineStart, lineY + Math.round(6 * u));
    ctx.lineTo(nameLineEnd, lineY + Math.round(6 * u));
    ctx.moveTo(dateLineStart, lineY + Math.round(6 * u));
    ctx.lineTo(dateLineEnd, lineY + Math.round(6 * u));
    ctx.stroke();

    cursorY += Math.round(108 * u);
  }

  // 3. Worksheet Title + Answer Key Badge (wraps cleanly onto up to 2 lines without squishing)
  const baseTitle = config.title.trim() || printed.defaultTitle;
  const displayTitle = showAnswerKey
    ? `${baseTitle} — ${printed.answerKeyBadge}`
    : baseTitle;
  const titleMetrics = drawWrappedTitle(ctx, {
    text: displayTitle,
    centerX: w / 2,
    topY: cursorY,
    maxWidth: contentW,
    baseFontSize: Math.round(74 * u),
    minFontSize: Math.round(46 * u),
    fontWeight: 800,
    color: showAnswerKey ? '#E63946' : '#0F1E36',
    maxLines: 2,
    lineHeightRatio: 1.18,
  });
  cursorY += titleMetrics.totalHeight + Math.round(20 * u);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Subtle helper subtitle
  const subSize = Math.round(34 * u);
  ctx.font = `600 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#64748B';
  const helperLine = showAnswerKey
    ? printed.answerKeySubtitle
    : printed.worksheetSubtitle;
  ctx.fillText(helperLine, w / 2, cursorY + Math.round(30 * u), contentW);
  cursorY += Math.round(72 * u);

  // 4. Compute Maze Bounding Box with generous clearance for Start & Finish Arrows
  const footerClearance = Math.round(185 * u);
  const arrowPadX = config.placement === 'left-right' ? Math.round(165 * u) : Math.round(70 * u);
  const arrowPadTop = Math.round(135 * u);
  const arrowPadBottom =
    config.placement === 'top-bottom' ? Math.round(145 * u) : Math.round(70 * u);

  const availW = Math.max(200 * u, contentW - arrowPadX * 2);
  const availH = Math.max(200 * u, h - footerClearance - cursorY - arrowPadTop - arrowPadBottom);

  const cellSize = Math.min(availW / maze.cols, availH / maze.rows);
  const mazeW = cellSize * maze.cols;
  const mazeH = cellSize * maze.rows;
  const originX = (w - mazeW) / 2;
  const originY = cursorY + arrowPadTop + (availH - mazeH) / 2;

  // 5. Optional Answer Key Solution Path (drawn underneath walls for crisp layering)
  if (showAnswerKey && maze.solution.length > 0) {
    ctx.save();
    const pathW = Math.max(2.2, Math.min(cellSize * 0.34, 18 * u));
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = pathW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = (col: number) => originX + (col + 0.5) * cellSize;
    const cy = (row: number) => originY + (row + 0.5) * cellSize;

    ctx.beginPath();
    // Lead-in from Start opening
    const sCell = maze.start;
    const leadOffset = cellSize * 0.62;
    const startLeadX =
      cx(sCell.col) +
      (sCell.entryDir === 'W' ? -leadOffset : sCell.entryDir === 'E' ? leadOffset : 0);
    const startLeadY =
      cy(sCell.row) +
      (sCell.entryDir === 'N' ? -leadOffset : sCell.entryDir === 'S' ? leadOffset : 0);
    ctx.moveTo(startLeadX, startLeadY);

    for (const pt of maze.solution) {
      ctx.lineTo(cx(pt.col), cy(pt.row));
    }

    // Lead-out through Finish opening when on outer boundary
    const fCell = maze.finish;
    if (fCell.exitDir) {
      const endLeadX =
        cx(fCell.col) +
        (fCell.exitDir === 'W' ? -leadOffset : fCell.exitDir === 'E' ? leadOffset : 0);
      const endLeadY =
        cy(fCell.row) +
        (fCell.exitDir === 'N' ? -leadOffset : fCell.exitDir === 'S' ? leadOffset : 0);
      ctx.lineTo(endLeadX, endLeadY);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 6. Crisp Maze Walls
  const rawWallPx = Math.max(1.2, config.wallThickness * 2.5 * u);
  const wallPx = Math.min(rawWallPx, cellSize * 0.24);
  ctx.save();
  ctx.strokeStyle = config.wallColor || '#000000';
  ctx.lineWidth = wallPx;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  for (let r = 0; r < maze.rows; r++) {
    for (let c = 0; c < maze.cols; c++) {
      const cell = maze.cells[r][c];
      if (!cell.active) continue;
      const x1 = originX + c * cellSize;
      const y1 = originY + r * cellSize;
      const x2 = x1 + cellSize;
      const y2 = y1 + cellSize;

      // Always draw N and W walls; draw S and E only if neighbor is inactive or out of bounds
      // (prevents double-stroking shared internal walls while guaranteeing crisp outer contour)
      if (cell.walls.N) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y1);
      }
      if (cell.walls.W) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1, y2);
      }
      const southNeighborActive = r + 1 < maze.rows && maze.cells[r + 1][c].active;
      if (cell.walls.S && !southNeighborActive) {
        ctx.moveTo(x1, y2);
        ctx.lineTo(x2, y2);
      }
      const eastNeighborActive = c + 1 < maze.cols && maze.cells[r][c + 1].active;
      if (cell.walls.E && !eastNeighborActive) {
        ctx.moveTo(x2, y1);
        ctx.lineTo(x2, y2);
      }
    }
  }
  ctx.stroke();
  ctx.restore();

  // 7. Crisp Green START & Red FINISH Arrow Indicators
  const arrowLen = Math.max(36 * u, Math.min(82 * u, cellSize * 0.92));
  const shaftW = Math.max(3, Math.min(12 * u, cellSize * 0.16));
  const headLen = Math.max(10, Math.min(34 * u, cellSize * 0.42));
  const badgeFontSize = Math.max(12, Math.round(30 * u));

  const drawEndpointIndicator = (
    cell: { col: number; row: number },
    dir: Dir | null,
    kind: 'start' | 'finish'
  ) => {
    const color = kind === 'start' ? '#16A34A' : '#E63946';
    const label = kind === 'start' ? printed.startLabel : printed.finishLabel;
    const cx = originX + (cell.col + 0.5) * cellSize;
    const cy = originY + (cell.row + 0.5) * cellSize;

    if (!dir) {
      // Interior center finish (Edge to Center mode): crisp red concentric bullseye + dot
      const rOuter = Math.max(6, cellSize * 0.34);
      const rInner = Math.max(3, cellSize * 0.15);
      ctx.save();
      ctx.fillStyle = '#FEE2E2';
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, cellSize * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const gap = Math.max(6 * u, cellSize * 0.14);
    let fromX = cx;
    let fromY = cy;
    let toX = cx;
    let toY = cy;
    let labelX = cx;
    let labelY = cy;
    let align: CanvasTextAlign = 'center';

    if (dir === 'N') {
      const wallY = originY + cell.row * cellSize;
      if (kind === 'start') {
        fromY = wallY - gap - arrowLen;
        toY = wallY - gap * 0.4;
      } else {
        fromY = wallY - gap * 0.4;
        toY = wallY - gap - arrowLen;
      }
      labelY = wallY - gap - arrowLen - Math.round(16 * u);
    } else if (dir === 'S') {
      const wallY = originY + (cell.row + 1) * cellSize;
      if (kind === 'start') {
        fromY = wallY + gap + arrowLen;
        toY = wallY + gap * 0.4;
      } else {
        fromY = wallY + gap * 0.4;
        toY = wallY + gap + arrowLen;
      }
      labelY = wallY + gap + arrowLen + Math.round(34 * u);
    } else if (dir === 'W') {
      const wallX = originX + cell.col * cellSize;
      if (kind === 'start') {
        fromX = wallX - gap - arrowLen;
        toX = wallX - gap * 0.4;
      } else {
        fromX = wallX - gap * 0.4;
        toX = wallX - gap - arrowLen;
      }
      labelX = wallX - gap - arrowLen * 0.5;
      labelY = cy - Math.round(30 * u);
      align = 'center';
    } else {
      const wallX = originX + (cell.col + 1) * cellSize;
      if (kind === 'start') {
        fromX = wallX + gap + arrowLen;
        toX = wallX + gap * 0.4;
      } else {
        fromX = wallX + gap * 0.4;
        toX = wallX + gap + arrowLen;
      }
      labelX = wallX + gap + arrowLen * 0.5;
      labelY = cy - Math.round(30 * u);
      align = 'center';
    }

    drawArrow(ctx, fromX, fromY, toX, toY, color, shaftW, headLen);

    ctx.save();
    ctx.font = `800 ${badgeFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, labelX, labelY);
    ctx.restore();
  };

  drawEndpointIndicator(maze.start, maze.start.entryDir, 'start');
  drawEndpointIndicator(maze.finish, maze.finish.exitDir, 'finish');

  // 8. Subtle Clorzilla Footer Watermark
  const footerSize = Math.round(28 * u);
  ctx.font = `600 ${footerSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#94A3B8';
  ctx.textBaseline = 'alphabetic';
  const footerY = h - Math.round(118 * u);

  ctx.textAlign = 'left';
  ctx.fillText(`clorzilla.com  •  ${printed.footerSubtitle}`, marginX, footerY);

  ctx.textAlign = 'right';
  const paperTag = config.paperSize === 'a4' ? 'A4' : 'US Letter';
  const pageLabel = showAnswerKey ? `${printed.answerKeyBadge}  •  ` : '';
  ctx.fillText(`${pageLabel}${paperTag} • 300 DPI`, w - marginX, footerY);

  ctx.restore();
}

async function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await canvasToPngBlob(canvas);
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Exports a crisp 300 DPI PDF (1 page for worksheet only, or 2 pages with Answer Key as Page 2).
 */
export async function generateMazePdfBytes(
  maze: GeneratedMaze,
  config: MazeWorksheetConfig
): Promise<Uint8Array> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const metrics = getMazePaperMetrics(config.paperSize);
  const printed = getMazeLocalePack(config.language || 'en').printed;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(config.title.trim() || printed.defaultTitle);
  pdfDoc.setAuthor('Clorzilla (clorzilla.com)');
  pdfDoc.setSubject(printed.pdfSubject);
  pdfDoc.setCreator(printed.pdfCreator);

  const offscreen = document.createElement('canvas');
  const pagesToRender = config.includeAnswerKey ? [false, true] : [false];

  try {
    for (const isAnswerKey of pagesToRender) {
      renderMazePageToCanvas(offscreen, maze, config, isAnswerKey, metrics.heightPx300);
      const pngBytes = await canvasToPngBytes(offscreen);
      const pngImage = await pdfDoc.embedPng(pngBytes);
      const page = pdfDoc.addPage([metrics.widthPt, metrics.heightPt]);
      page.drawImage(pngImage, {
        x: 0,
        y: 0,
        width: metrics.widthPt,
        height: metrics.heightPt,
      });
    }
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }

  return pdfDoc.save();
}

/**
 * Generates a crisp 300 DPI PNG blob of either the Maze Worksheet or Answer Key view.
 */
export async function generateMazePngBlob(
  maze: GeneratedMaze,
  config: MazeWorksheetConfig,
  showAnswerKey: boolean
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness rejections
    }
  }

  const metrics = getMazePaperMetrics(config.paperSize);
  const offscreen = document.createElement('canvas');
  try {
    renderMazePageToCanvas(offscreen, maze, config, showAnswerKey, metrics.heightPx300);
    return await canvasToPngBlob(offscreen);
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }
}

/**
 * Prints the maze worksheet (and optionally Answer Key as Page 2) cleanly via hidden iframe.
 */
export async function printMazeWorksheet(
  maze: GeneratedMaze,
  config: MazeWorksheetConfig,
  printPages: boolean[] // e.g. [false] or [false, true] or [true]
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore
    }
  }

  const metrics = getMazePaperMetrics(config.paperSize);
  const offscreen = document.createElement('canvas');
  const printLongSide = Math.min(2400, metrics.heightPx300);
  const dataUrls: string[] = [];

  for (const isAnswerKey of printPages) {
    renderMazePageToCanvas(offscreen, maze, config, isAnswerKey, printLongSide);
    dataUrls.push(offscreen.toDataURL('image/png'));
  }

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

  doc.title = `${config.title.trim() || 'Maze Challenge'} - clorzilla.com`;
  const style = doc.createElement('style');
  const pageSizeCss = `${config.paperSize === 'a4' ? 'A4' : 'letter'} portrait`;
  style.textContent = `
    @page { size: ${pageSizeCss}; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .sheet-page { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; page-break-after: always; break-after: page; }
    .sheet-page:last-child { page-break-after: auto; break-after: auto; }
    img { max-width: 100%; max-height: 100%; width: 100%; height: 100%; object-fit: contain; display: block; }
  `;
  doc.head.appendChild(style);

  let loadedCount = 0;
  let printed = false;
  let cleaned = false;
  const cleanupIframe = () => {
    if (cleaned) return;
    cleaned = true;
    iframe.remove();
  };
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow?.addEventListener('afterprint', cleanupIframe, { once: true });
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(cleanupIframe, 60000);
    }
  };

  for (let i = 0; i < dataUrls.length; i++) {
    const wrap = doc.createElement('div');
    wrap.className = 'sheet-page';
    const img = doc.createElement('img');
    img.alt = `Maze page ${i + 1}`;
    img.addEventListener(
      'load',
      () => {
        loadedCount += 1;
        if (loadedCount >= dataUrls.length) triggerPrint();
      },
      { once: true }
    );
    img.addEventListener('error', () => {
      loadedCount += 1;
      if (loadedCount >= dataUrls.length) triggerPrint();
    });
    img.src = dataUrls[i];
    wrap.appendChild(img);
    doc.body.appendChild(wrap);
  }
}
