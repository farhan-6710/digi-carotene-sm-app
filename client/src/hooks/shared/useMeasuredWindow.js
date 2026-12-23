import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { VIRTUALIZED_LIST_OVERSCAN } from "@/constants/shared/virtualizedList";
import { buildRowOffsets, getVisibleRange } from "@/utils/shared/virtualWindow";

// Ignore sub-pixel jitter so rows do not re-render on rounding noise.
const MIN_HEIGHT_CHANGE_PX = 0.5;

// Which rows of a long list to draw. Rows are measured once they are on the screen, so their place comes from their real
// height. When a row above the screen turns out taller or shorter, the scroll position moves along, so nothing jumps
export function useMeasuredWindow({ keys, estimateSize }) {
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

  // Ref callback for each row: observe while mounted, stop on unmount.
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
  const viewHeight = viewportHeight > 0 ? viewportHeight : estimateSize * (VIRTUALIZED_LIST_OVERSCAN + 4);
  const { start, end } = getVisibleRange(offsets, scrollTop, viewHeight, VIRTUALIZED_LIST_OVERSCAN);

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
