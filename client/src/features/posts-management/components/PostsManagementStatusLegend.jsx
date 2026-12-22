import { statusColors, statusLabels, statusOptions } from "@/features/posts-management/constants/postsManagement";
import { cn } from "@/shared/lib/utils";

/** Colour key for post statuses, shown in the calendar and list headers. */
export function PostsManagementStatusLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-label="Status colours">
      {statusOptions.map((status) => (
        <li key={status} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className={cn("size-2 shrink-0 rounded-full", statusColors[status])} aria-hidden="true" />
          {statusLabels[status]}
        </li>
      ))}
    </ul>
  );
}
