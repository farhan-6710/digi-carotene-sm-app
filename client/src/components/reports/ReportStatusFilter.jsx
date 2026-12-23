import { statusColors, statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import {
  reportStatusFilterActiveStyles,
  reportStatusFilterAllActiveStyle,
  reportStatusFilterInactiveStyle,
} from "@/constants/reports/reportStatusFilterStyles";
import { cn } from "@/lib/utils";
import { toggleReportStatus } from "@/utils/reports/reportFilters";

const LABEL = "Filter by status";
const INACTIVE_CLASS = cn(reportStatusFilterInactiveStyle, "hover:bg-muted/50 hover:text-muted-foreground");

// "All" and one button per status. Several statuses can be on at once; none means all
export function ReportStatusFilter({ statuses, onChange }) {
  const showAll = statuses.length === 0;

  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
      <span className="shrink-0 text-[11px] font-medium text-muted-foreground">{LABEL}</span>
      <div
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/40 p-1"
        role="group"
        aria-label={LABEL}
      >
        <button
          type="button"
          onClick={() => onChange([])}
          className={cn(
            "inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-all",
            showAll ? reportStatusFilterAllActiveStyle : INACTIVE_CLASS,
          )}
          aria-pressed={showAll}
        >
          All
        </button>

        {statusOptions.map((status) => {
          const isActive = statuses.includes(status);

          return (
            <button
              key={status}
              type="button"
              onClick={() => onChange(toggleReportStatus(statuses, status))}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-all",
                isActive ? reportStatusFilterActiveStyles[status] : INACTIVE_CLASS,
              )}
              aria-pressed={isActive}
            >
              <span
                className={cn(
                  "rounded-full transition-all",
                  isActive ? "size-1.5 " + statusColors[status] : "size-1 bg-muted-foreground/35",
                )}
              />
              <span>{statusLabels[status]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
