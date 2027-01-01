import { Badge } from "@/components/reui/badge";

// The small round number in a filter button: how many choices are on
export function FilterCount({ count }) {
  return <Badge className="h-4.5 min-w-4.5 rounded-full px-1 tabular-nums">{count}</Badge>;
}
