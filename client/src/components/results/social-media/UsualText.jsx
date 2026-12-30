import { compareWithUsual } from "@/utils/results/social-media/usualPost";
import { cn } from "@/lib/utils";

const COLORS = { up: "font-semibold text-status-done", down: "font-semibold text-destructive" };

// How a number of a post does next to a usual post: "45% more" in green, "32% less" in red. A small difference has no colour
export function UsualText({ now, usual }) {
  const change = compareWithUsual(now, usual);
  if (!change) return "—";
  return <span className={cn("whitespace-nowrap", COLORS[change.direction])}>{change.text}</span>;
}
