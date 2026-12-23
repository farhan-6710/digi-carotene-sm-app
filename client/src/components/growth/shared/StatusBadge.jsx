import { cn } from "@/lib/utils";

const STATUS_BADGE_CLASS = {
  Active: "bg-status-posted/15 text-status-posted",
  Paused: "bg-status-scheduled/15 text-status-scheduled",
  Completed: "bg-muted text-muted-foreground",
};

// The status of a campaign, ad set or ad
export function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
        STATUS_BADGE_CLASS[status] ?? "bg-muted text-muted-foreground",
      )}
    >
      {status}
    </span>
  );
}
