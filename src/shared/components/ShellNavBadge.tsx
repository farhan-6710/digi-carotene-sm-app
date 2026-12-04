import { cn } from "@/shared/lib/utils";
import type { ShellNavBadgeProps } from "@/shared/types/components";

/** Red count pill next to a sidebar item (e.g. overdue follow-ups on My Day). */
export function ShellNavBadge({ count, collapsed = false }: ShellNavBadgeProps) {
  if (!count || count <= 0) return null;

  return (
    <span
      aria-label={`${count} overdue`}
      className={cn(
        "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] leading-5 font-semibold text-white",
        collapsed && "absolute top-1.5 right-1.5 min-w-4 px-1 leading-4",
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
