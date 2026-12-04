/** Top offset of every row plus the total height at the end (length = count + 1). */
export function buildRowOffsets(
  keys: string[],
  heights: Record<string, number>,
  estimateSize: number,
): number[] {
  const offsets = [0];
  keys.forEach((key, index) => {
    offsets.push(offsets[index] + (heights[key] ?? estimateSize));
  });
  return offsets;
}

/** Largest row index whose top is at or above `y` (binary search over row tops). */
function findRowAt(offsets: number[], y: number): number {
  let low = 0;
  let high = offsets.length - 2;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (offsets[mid] <= y) low = mid;
    else high = mid - 1;
  }
  return Math.max(0, low);
}

/** Rows to mount: those touching [scrollTop, scrollTop + viewHeight] plus `overscan` above and below. */
export function getVisibleRange(
  offsets: number[],
  scrollTop: number,
  viewHeight: number,
  overscan: number,
): { start: number; end: number } {
  const count = offsets.length - 1;
  if (count <= 0) return { start: 0, end: 0 };

  const firstVisible = findRowAt(offsets, scrollTop);
  const lastVisible = findRowAt(offsets, Math.max(scrollTop, scrollTop + viewHeight - 1));
  return {
    start: Math.max(0, firstVisible - overscan),
    end: Math.min(count, lastVisible + 1 + overscan),
  };
}
