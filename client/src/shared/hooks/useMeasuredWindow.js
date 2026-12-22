import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { buildRowOffsets, getVisibleRange } from "@/shared/utils/virtualWindow";

/** Ignore sub-pixel jitter so rows do not re-render on rounding noise. */
const MIN_HEIGHT_CHANGE_PX = 0.5;

/**
 * Variable-height windowing: rows are measured once mounted (ResizeObserver), so row tops
 * come from real heights, not the estimate. Rows measured above the viewport shift scrollTop
 * by the height delta so visible content does not jump.
 */
export function useMeasuredWindow({ keys, estimateSize, overscan }) {
  const [heights, setHeights] = useState({});
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const scrollNodeRef = useRef(null);
  const offsetsRef = useRef([0]);
  const heightsRef = useRef({});

  const offsets = useMemo(() => buildRowOffsets(keys, heights, estimateSize), [keys, heights, estimateSize]);

  const estimateRef = useRef(estimateSize);
  const rowObserverRef = useRef(null);

  useLayoutEffect(() => {
    offsetsRef.current = offsets;
    heightsRef.current = heights;
    estimateRef.current = estimateSize;
  }, [offsets, heights, estimateSize]);

  useEffect(() => () => rowObserverRef.current?.disconnect(), []);

  const handleRowResize = useCallback((entries) => {
    const updates = {};
    let scrollShift = 0;
    const currentScrollTop = scrollNodeRef.current?.scrollTop ?? 0;

    entries.forEach((entry) => {
      const node = entry.target;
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
    (node) => {
      if (!node) return;
      rowObserverRef.current ??= new ResizeObserver(handleRowResize);
      const observer = rowObserverRef.current;
      observer.observe(node);
      return () => observer.unobserve(node);
    },
    [handleRowResize],
  );

  const scrollRef = useCallback((node) => {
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
    onScroll: (event) => setScrollTop(event.currentTarget.scrollTop),
    offsets,
    start,
    end,
    totalHeight: offsets[offsets.length - 1],
  };
}
