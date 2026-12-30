import { cn } from "@/lib/utils";

// The red number next to a link, such as the overdue follow-ups
export function AppSidebarBadge({ count, isCollapsed = false }) {
  if (!count) return null;

  return (
    <span
      aria-label={`${count} overdue`}
      className={cn(
        "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full raised-icon [--face:var(--destructive)] px-1.5 text-xs leading-5 font-semibold text-destructive-foreground",
        isCollapsed && "absolute top-0 right-0 min-w-4 px-1 leading-4",
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
