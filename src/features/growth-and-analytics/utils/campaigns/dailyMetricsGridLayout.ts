import type { CSSProperties } from "react";

export const METRIC_COL_MIN_PX = 128;

export const LEADING_COL_PX = 136;

export const TABLE_PAD_PX = 48;

/** Matches Tailwind `gap-4` on daily metric header/rows. */
export const GRID_GAP_PX = 16;

export type DailyMetricsGridLayout = {
  /** Shared on header + each body row (template lives in gridStyle). */
  gridClass: string;
  gridStyle: CSSProperties;
  /** Passed to DirectoryTable `contentMinWidthPx` for horizontal scroll. */
  contentMinWidthPx: number;
};

/**
 * Unlimited metric columns via inline grid-template (avoids Tailwind purge).
 * Fixed px tracks only — header and body are separate grids; `max-content` /
 * content-based fr sizing makes them diverge (wide labels vs short numbers).
 */
export function dailyMetricsGridLayout(
  metricCount: number,
  leadingCols = 1,
): DailyMetricsGridLayout {
  const n = Math.max(metricCount, 1);
  const leading =
    leadingCols === 2
      ? `${LEADING_COL_PX}px ${LEADING_COL_PX}px`
      : `${LEADING_COL_PX}px`;
  const metrics = `repeat(${n}, ${METRIC_COL_MIN_PX}px)`;
  const totalCols = leadingCols + n;

  return {
    gridClass: "grid",
    gridStyle: {
      gridTemplateColumns: `${leading} ${metrics}`,
    },
    contentMinWidthPx:
      leadingCols * LEADING_COL_PX +
      n * METRIC_COL_MIN_PX +
      Math.max(0, totalCols - 1) * GRID_GAP_PX +
      TABLE_PAD_PX,
  };
}
