import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { buildRowOffsets, getVisibleRange } from "@/shared/utils/virtualWindow";

/** Ignore sub-pixel jitter so rows do not re-render on rounding noise. */
const MIN_HEIGHT_CHANGE_PX = 0.5;

type UseMeasuredWindowOptions = {
  keys: string[];
  estimateSize: number;
  overscan: number;
};

/**
 * Variable-height windowing: rows are measured once mounted (ResizeObserver), so row tops
 * come from real heights, not the estimate. Rows measured above the viewport shift scrollTop
 * by the height delta so visible content does not jump.
 */
export function useMeasuredWindow({ keys, estimateSize, overscan }: UseMeasuredWindowOptions) {
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const scrollNodeRef = useRef<HTMLDivElement | null>(null);
  const offsetsRef = useRef<number[]>([0]);
  const heightsRef = useRef<Record<string, number>>({});

  const offsets = useMemo(() => buildRowOffsets(keys, heights, estimateSize), [keys, heights, estimateSize]);

  const estimateRef = useRef(estimateSize);
  const rowObserverRef = useRef<ResizeObserver | null>(null);

  useLayoutEffect(() => {
    offsetsRef.current = offsets;
    heightsRef.current = heights;
    estimateRef.current = estimateSize;
  }, [offsets, heights, estimateSize]);

  useEffect(() => () => rowObserverRef.current?.disconnect(), []);

  const handleRowResize = useCallback((entries: ResizeObserverEntry[]) => {
    const updates: Record<string, number> = {};
    let scrollShift = 0;
    const currentScrollTop = scrollNodeRef.current?.scrollTop ?? 0;

    entries.forEach((entry) => {
      const node = entry.target as HTMLElement;
      const key = node.dataset.key;
      const height = entry.borderBoxSize[0]?.blockSize ?? node.offsetHeight;
      if (!key || height <= 0) return;

      const previous = heightsRef.current[key] ?? estimateRef.current;
      if (Math.abs(previous - height) < MIN_HEIGHT_CHANGE_PX) return;
      updates[key] = height;

      const rowTop = offsetsRef.current[Number(node.dataset.index)] ?? 0;
      if (rowTop < currentScrollTop) scrollShift += height - previous;
    });

    if (Object.keys(updates).length === 0) return;
    heightsRef.current = { ...heightsRef.current, ...updates };
    setHeights((current) => ({ ...current, ...updates }));
    if (scrollShift !== 0 && scrollNodeRef.current) scrollNodeRef.current.scrollTop += scrollShift;
  }, []);

  /** Ref callback for each row: observe while mounted, stop on unmount. */
  const measureRow = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      rowObserverRef.current ??= new ResizeObserver(handleRowResize);
      const observer = rowObserverRef.current;
      observer.observe(node);
      return () => observer.unobserve(node);
    },
    [handleRowResize],
  );

  const scrollRef = useCallback((node: HTMLDivElement | null) => {
    scrollNodeRef.current = node;
    if (!node) return;
    const sync = () => setViewportHeight(node.clientHeight);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => {
      observer.disconnect();
      scrollNodeRef.current = null;
    };
  }, []);

  // Before the scroller is measured, assume a few rows so the first paint is not empty.
  const viewHeight = viewportHeight > 0 ? viewportHeight : estimateSize * (overscan + 4);
  const { start, end } = getVisibleRange(offsets, scrollTop, viewHeight, overscan);

  return {
    scrollRef,
    measureRow,
    onScroll: (event: React.UIEvent<HTMLDivElement>) => setScrollTop(event.currentTarget.scrollTop),
    offsets,
    start,
    end,
    totalHeight: offsets[offsets.length - 1],
  };
}
