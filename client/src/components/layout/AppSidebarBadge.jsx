import { cn } from "@/lib/utils";

// The red number next to a link, such as the overdue follow-ups
export function AppSidebarBadge({ count, isCollapsed = false }) {
  if (!count) return null;

  return (
    <span
      aria-label={`${count} overdue`}
      className={cn(
        "inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-destructive px-1 text-xs font-medium text-background tabular-nums",
        isCollapsed && "absolute -top-0.5 -right-0.5",
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
