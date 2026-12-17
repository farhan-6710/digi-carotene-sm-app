import { TrendingDown, TrendingUp } from "lucide-react";

import type { TeamPostingGrowthBadgeProps } from "@/features/team-dashboard/types/components";
import { POSTING_GROWTH_UP_CLASS, POSTING_GROWTH_DOWN_CLASS } from "@/features/team-dashboard/constants/teamPostingGrowth";

export function TeamPostingGrowthBadge({ label, isUp }: TeamPostingGrowthBadgeProps) {
  return (
    <div className={isUp ? POSTING_GROWTH_UP_CLASS : POSTING_GROWTH_DOWN_CLASS}>
      {isUp ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
      <span>{label}</span>
    </div>
  );
}
