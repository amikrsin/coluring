import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalScrollTapeProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  ariaLabel?: string;
  /** Reset scroll position to 0 when this key changes (e.g., switching Tools -> Shapes). */
  resetKey?: string;
}

/**
 * Single-row horizontal scrollable strip ("tape") that works seamlessly across:
 * - Mobile touch screens (native momentum horizontal swipe via touch-pan-x)
 * - Desktop / responsive-preview mouse drag (click-and-drag with click suppression)
 * - Mouse wheel & trackpad horizontal/vertical scrolling
 * - Clickable left/right chevron buttons that appear whenever overflow exists
 */
export const HorizontalScrollTape: React.FC<HorizontalScrollTapeProps> = ({
  children,
  className = '',
  contentClassName = '',
  ariaLabel,
  resetKey,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll - el.scrollLeft > 2);
  }, []);

  // Reset scroll to start when switching sub-views (e.g. Tools -> Shapes -> Stamps)
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateScrollEdges();
  }, [resetKey, updateScrollEdges]);

  // Observe size changes + attach non-passive wheel listener for smooth desktop wheel scrolling
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    updateScrollEdges();
    const raf = window.requestAnimationFrame(updateScrollEdges);

    const onScroll = () => updateScrollEdges();
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;
      e.preventDefault();
      el.scrollLeft += delta;
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollEdges);
      ro.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', onWheel);
      ro?.disconnect();
    };
  }, [updateScrollEdges, children]);

  // Mouse-only drag-to-scroll (preserves 100% native touch momentum scrolling on mobile!)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    };

    const handleWindowMouseMove = (moveEvent: MouseEvent) => {
      const state = dragStateRef.current;
      if (!state.active || !scrollerRef.current) return;
      const dx = moveEvent.clientX - state.startX;
      if (!state.didDrag && Math.abs(dx) > 5) {
        state.didDrag = true;
        setIsDragging(true);
      }
      if (state.didDrag) {
        moveEvent.preventDefault();
        scrollerRef.current.scrollLeft = state.startScrollLeft - dx;
      }
    };

    const handleWindowMouseUp = () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      dragStateRef.current.active = false;
      setIsDragging(false);
      // Reset didDrag after the click event phase completes
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 0);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.didDrag = false;
    }
  };

  const nudgeScroll = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(140, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className={`relative flex-1 min-w-0 max-w-full flex items-center ${className}`}>
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => nudgeScroll(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-6 h-full bg-gradient-to-r from-white via-white/95 to-transparent dark:from-[#111C2D] dark:via-[#111C2D]/95 flex items-center justify-start pl-0.5 text-[#475569] dark:text-slate-200 hover:text-[#EA580C] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
        </button>
      )}

      <div
        ref={scrollerRef}
        role="region"
        aria-label={ariaLabel}
        onMouseDown={handleMouseDown}
        onClickCapture={handleClickCapture}
        className={`w-full min-w-0 flex flex-nowrap items-center overflow-x-auto no-scrollbar touch-pan-x select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${contentClassName}`}
      >
        {children}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => nudgeScroll(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-6 h-full bg-gradient-to-l from-white via-white/95 to-transparent dark:from-[#111C2D] dark:via-[#111C2D]/95 flex items-center justify-end pr-0.5 text-[#475569] dark:text-slate-200 hover:text-[#EA580C] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      )}
    </div>
  );
};
