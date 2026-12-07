import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type SparklinePoint = {
  value: number;
};

export type StatCardTrend = "positive" | "negative";

export type StatCardItem = {
  id: string;
  label: string;
  value: string;
  description?: string;
  descriptionTooltip?: string;
  delta?: string;
  deltaLabel?: string;
  trend?: StatCardTrend;
  sparklineData?: SparklinePoint[];
  sparklineColor?: string;
  href?: string;
  icon: LucideIcon;
};

export type StatCardShellProps = {
  href?: string;
  children: ReactNode;
  glowBg?: "primary" | "accent";
};

export type StatCardContentProps = {
  card: StatCardItem;
  idx: number;
  isLoading: boolean;
};
