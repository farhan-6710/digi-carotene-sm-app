import { ArrowDown, ArrowUp } from "lucide-react";

import { formatCompact } from "@/utils/results/shared/formatters";
import { getChangePercent } from "@/utils/results/social-media/comparePeriods";
import { cn } from "@/lib/utils";

// How much a number changed: "↑ 12% from 1,240". before: the number of the period before
export function ChangeText({ now, before }) {
  const percent = getChangePercent(now, before);
  if (percent === null) return `${formatCompact(before)} before`;
  if (percent === 0) return "Same as before";

  const Arrow = percent > 0 ? ArrowUp : ArrowDown;
  return (
    <>
      <span className={cn("font-semibold whitespace-nowrap", percent > 0 ? "text-status-done" : "text-destructive")}>
        <Arrow className="mr-0.5 inline size-3 align-[-1px]" aria-hidden="true" />
        <span className="sr-only">{percent > 0 ? "Up" : "Down"} </span>
        {Math.abs(percent)}%
      </span>{" "}
      <span className="whitespace-nowrap">from {formatCompact(before)}</span>
    </>
  );
}
