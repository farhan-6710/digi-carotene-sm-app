import {
  statusColors,
  statusLabels,
  statusText,
} from "@/features/posts-management/constants/postsManagement";
import { REPORTS_DIRECTORY_ROW_GRID_CLASS } from "@/features/reports/constants/reportsDirectory";
import type { ReportsTableRowProps } from "@/features/reports/types/components";
import { formatPostedOn, formatReportTableDate } from "@/features/reports/utils/reportsFormat";
import { cn } from "@/shared/lib/utils";

/** One post line under a client in the report table. */
export function ReportsTableRow({ row, clientName }: ReportsTableRowProps) {
  return (
    <div
      className={cn(
        "grid gap-3 px-4 py-3 sm:px-5 max-lg:space-y-2 lg:items-center lg:gap-4",
        REPORTS_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      <div className="text-sm text-muted-foreground max-lg:hidden">
        {clientName}
      </div>

      <div className="text-sm text-foreground max-lg:text-xs">
        <span className="font-semibold tracking-wider text-muted-foreground lg:hidden">
          DATE{" "}
        </span>
        {formatReportTableDate(row.toBePostedDate)}
      </div>

      <div className="font-mono text-sm text-muted-foreground max-lg:text-xs">
        <span className="font-semibold tracking-wider text-muted-foreground lg:hidden">
          TIME{" "}
        </span>
        {row.toBePostedTime}
      </div>

      <div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${statusText[row.status]}`}
        >
          <span
            className={`size-2 rounded-full ${statusColors[row.status]}`}
          />
          {statusLabels[row.status]}
        </span>
      </div>

      <div className="text-sm text-muted-foreground max-lg:text-xs">
        <span className="font-semibold tracking-wider text-muted-foreground lg:hidden">
          POSTED ON{" "}
        </span>
        {formatPostedOn(row.postedDate, row.postedTime)}
      </div>
    </div>
  );
}
