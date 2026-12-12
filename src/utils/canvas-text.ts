/**
 * Shared canvas typography helpers for Clorzilla printable worksheet generators.
 * Ensures long titles wrap cleanly onto up to 2 lines (or auto-scale within a readable floor)
 * instead of clipping or horizontally squishing via single-line fillText maxWidth.
 */

export interface WrappedTitleOptions {
  text: string;
  centerX: number;
  topY: number;
  maxWidth: number;
  baseFontSize: number;
  minFontSize: number;
  fontWeight?: number | string;
  fontFamily?: string;
  color?: string;
  maxLines?: number;
  lineHeightRatio?: number;
}

export interface WrappedTitleResult {
  lines: string[];
  fontSize: number;
  lineHeight: number;
  totalHeight: number;
}

function splitWordToFit(
  ctx: CanvasRenderingContext2D,
  word: string,
  maxWidth: number
): string[] {
  if (ctx.measureText(word).width <= maxWidth) return [word];
  const parts: string[] = [];
  let current = '';
  for (const ch of Array.from(word)) {
    const candidate = current + ch;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      parts.push(current);
      current = ch;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const rawWord of words) {
    const subWords = splitWordToFit(ctx, rawWord, maxWidth);
    for (const word of subWords) {
      const candidate = current ? `${current} ${word}` : word;
      if (!current || ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function truncateToMaxWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const trimmed = text.trim();
  if (!trimmed || maxWidth <= 0) return '';
  if (ctx.measureText(trimmed).width <= maxWidth) return trimmed;
  const ellipsis = '…';
  const ellipsisW = ctx.measureText(ellipsis).width;
  if (ellipsisW >= maxWidth) return ellipsis;
  const chars = Array.from(trimmed);
  let low = 0;
  let high = chars.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const slice = chars.slice(0, mid).join('').trimEnd();
    if (ctx.measureText(slice).width + ellipsisW <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return `${chars.slice(0, low).join('').trimEnd()}${ellipsis}`;
}

export function drawWrappedTitle(
  ctx: CanvasRenderingContext2D,
  opts: WrappedTitleOptions
): WrappedTitleResult {
  const clean = opts.text.trim();
  const maxLines = Math.max(1, opts.maxLines ?? 2);
  const lineHeightRatio = opts.lineHeightRatio ?? 1.18;
  const fontWeight = opts.fontWeight ?? 800;
  const fontFamily = opts.fontFamily ?? '"Plus Jakarta Sans", system-ui, sans-serif';
  const color = opts.color ?? '#0F1E36';

  if (!clean) {
    return { lines: [], fontSize: opts.baseFontSize, lineHeight: 0, totalHeight: 0 };
  }

  ctx.save();
  const setFont = (size: number) => {
    ctx.font = `${fontWeight} ${Math.round(size)}px ${fontFamily}`;
  };

  let chosenSize = opts.baseFontSize;
  let chosenLines: string[] = [clean];

  // 1. Check if full base size fits cleanly on 1 line
  setFont(opts.baseFontSize);
  if (ctx.measureText(clean).width <= opts.maxWidth) {
    chosenSize = opts.baseFontSize;
    chosenLines = [clean];
  } else {
    // 2. Try gentle single-line scale-down (down to 84% of base or minFontSize) before wrapping
    const gentleSingleSize = Math.max(opts.minFontSize, opts.baseFontSize * 0.84);
    setFont(gentleSingleSize);
    if (ctx.measureText(clean).width <= opts.maxWidth) {
      chosenSize = gentleSingleSize;
      chosenLines = [clean];
    } else if (maxLines > 1) {
      // 3. Wrap nicely onto up to maxLines, stepping down size only if needed to fit within maxLines
      const candidateSizes = [
        Math.max(opts.minFontSize, opts.baseFontSize * 0.82),
        Math.max(opts.minFontSize, opts.baseFontSize * 0.72),
        opts.minFontSize,
      ];
      let fitted = false;
      for (const size of candidateSizes) {
        setFont(size);
        const wrapped = wrapTextLines(ctx, clean, opts.maxWidth);
        if (wrapped.length <= maxLines) {
          chosenSize = size;
          chosenLines = wrapped;
          fitted = true;
          break;
        }
      }
      if (!fitted) {
        chosenSize = opts.minFontSize;
        setFont(chosenSize);
        const wrapped = wrapTextLines(ctx, clean, opts.maxWidth);
        if (wrapped.length <= maxLines) {
          chosenLines = wrapped;
        } else {
          const head = wrapped.slice(0, maxLines - 1);
          const tail = wrapped.slice(maxLines - 1).join(' ');
          chosenLines = [...head, truncateToMaxWidth(ctx, tail, opts.maxWidth)];
        }
      }
    } else {
      chosenSize = opts.minFontSize;
      setFont(chosenSize);
      chosenLines = [truncateToMaxWidth(ctx, clean, opts.maxWidth)];
    }
  }

  setFont(chosenSize);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const lineHeight = Math.round(chosenSize * lineHeightRatio);
  const firstBaselineY = opts.topY + Math.round(chosenSize * 0.96);

  for (let i = 0; i < chosenLines.length; i++) {
    ctx.fillText(chosenLines[i], opts.centerX, firstBaselineY + i * lineHeight);
  }

  ctx.restore();

  return {
    lines: chosenLines,
    fontSize: chosenSize,
    lineHeight,
    totalHeight: chosenLines.length * lineHeight,
  };
}
