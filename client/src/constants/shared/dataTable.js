/** Fixed min track width so mobile keeps a real table + horizontal scroll (no stacked cards). */
export const DATA_TABLE_MIN_WIDTH_CLASS = "min-w-[44rem]";

/** Wide table wrapper: horizontal scroll without rubber-band at edges. `relative` keeps hidden labels inside it. */
export const TABLE_HORIZONTAL_SCROLL_CLASS =
  "relative max-w-full overflow-x-auto overscroll-x-none";

/**
 * Header and body use separate grids with the same template. Without this,
 * long cell text sets min-width:auto and each row/header sizes tracks
 * differently — columns look misaligned. Force tracks to share width.
 */
export const DATA_TABLE_TRACK_ALIGN_CLASS =
  "[&_.grid]:w-full [&_.grid>*]:min-w-0";

/**
 * Wide / many-column tables: stretch every grid to the shared track width
 * (fixed px columns). Do not use min-w-0 — that lets header/body diverge.
 */
export const DATA_TABLE_SCROLL_TRACK_CLASS = "[&_.grid]:w-full";

/** Smallest track width (px) for wide, horizontally scrolling tables (44rem). */
export const DATA_TABLE_MIN_CONTENT_WIDTH_PX = 44 * 16;
