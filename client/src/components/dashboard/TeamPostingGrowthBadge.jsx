import { TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";

const UP_CLASS = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400";
const DOWN_CLASS = "bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400";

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
