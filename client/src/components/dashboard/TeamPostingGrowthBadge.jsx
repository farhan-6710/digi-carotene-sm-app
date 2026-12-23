import { TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";

const UP_CLASS = "bg-status-done/10 text-status-done";
const DOWN_CLASS = "bg-destructive/10 text-destructive";

// How much more or less was posted than in the month it is compared with
export function TeamPostingGrowthBadge({ label, isUp }) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        isUp ? UP_CLASS : DOWN_CLASS,
      )}
    >
      {isUp ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
      <span>{label}</span>
    </div>
  );
}
