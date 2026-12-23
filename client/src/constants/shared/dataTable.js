// Fixed min track width so mobile keeps a real table + horizontal scroll (no stacked cards).
export const DATA_TABLE_MIN_WIDTH_CLASS = "min-w-[44rem]";

// Wide table wrapper: horizontal scroll without rubber-band at edges. `relative` keeps hidden labels inside it.
export const TABLE_HORIZONTAL_SCROLL_CLASS =
  "relative max-w-full overflow-x-auto overscroll-x-none";

// The header and each row are separate grids with the same columns. Without this, a long text makes the columns of its
// own row wider, and they no longer line up
export const DATA_TABLE_TRACK_ALIGN_CLASS =
  "[&_.grid]:w-full [&_.grid>*]:min-w-0";

// For wide tables: every grid is as wide as the whole table. min-w-0 here would let the header and the rows drift apart
export const DATA_TABLE_SCROLL_TRACK_CLASS = "[&_.grid]:w-full";

// Smallest track width (px) for wide, horizontally scrolling tables (44rem).
export const DATA_TABLE_MIN_CONTENT_WIDTH_PX = 44 * 16;
