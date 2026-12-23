import { useMemo } from "react";

import { VIRTUALIZED_LIST_OVERSCAN } from "@/constants/shared/virtualizedList";
import { useMeasuredWindow } from "@/hooks/shared/useMeasuredWindow";
import { cn } from "@/lib/utils";

// A long list that only draws the rows near the scroll position. Rows may have any height. For tables, use the pages of
// DataTable
export function VirtualizedList({
  items,
  estimateSize,
  getItemKey,
  children,
  className,
  overscan = VIRTUALIZED_LIST_OVERSCAN,
  empty,
  onWheel,
}) {
  const keys = useMemo(
    () => items.map((item, index) => getItemKey(item, index)),
    [items, getItemKey],
  );
  const { scrollRef, measureRow, onScroll, offsets, start, end, totalHeight } =
    useMeasuredWindow({
      keys,
      estimateSize,
      overscan,
    });

  return (
    <div
      ref={scrollRef}
      className={cn(
        "min-h-0 overflow-y-auto [overflow-anchor:none]",
        className,
      )}
      onScroll={onScroll}
      onWheel={onWheel}
    >
      {items.length === 0 ? (
        (empty ?? null)
      ) : (
        <div className="relative w-full" style={{ height: totalHeight }}>
          {items.slice(start, end).map((item, offset) => {
            const index = start + offset;
            return (
              <div
                key={keys[index]}
                ref={measureRow}
                data-key={keys[index]}
                data-index={index}
                className="absolute right-0 left-0"
                style={{ top: offsets[index] }}
              >
                {children(item, index)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
