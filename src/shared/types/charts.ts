import type { ReactNode } from "react";

/** One slice of a donut chart. */
export type CategoryDatum = {
  key: string;
  label: string;
  value: number;
  color: string;
};

/** One bar of a bar chart. */
export type LabeledValue = {
  label: string;
  value: number;
};

export type ChartCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
  children: ReactNode;
};

export type DonutChartProps = Pick<ChartCardProps, "title" | "description"> & {
  data: CategoryDatum[];
  centerLabel?: string;
  formatValue?: (value: number) => string;
};

export type HorizontalBarChartProps = Pick<ChartCardProps, "title" | "description" | "action" | "emptyMessage"> & {
  data: LabeledValue[];
  color?: string;
  /** Tooltip label for the bar value (default "Posts"). */
  valueLabel?: string;
  /** Width kept for the labels, in pixels. */
  labelWidth?: number;
};
