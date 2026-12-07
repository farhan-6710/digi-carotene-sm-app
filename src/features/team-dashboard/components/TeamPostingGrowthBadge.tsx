import { TrendingDown, TrendingUp } from "lucide-react";

import type { TeamPostingGrowthBadgeProps } from "@/features/team-dashboard/types/components";

const UP_CLASS =
  "flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400";
const DOWN_CLASS =
  "flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600 dark:bg-rose-950/30 dark:text-rose-400";

export function TeamPostingGrowthBadge({ label, isUp }: TeamPostingGrowthBadgeProps) {
  return (
    <div className={isUp ? UP_CLASS : DOWN_CLASS}>
      {isUp ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
      <span>{label}</span>
    </div>
  );
}
