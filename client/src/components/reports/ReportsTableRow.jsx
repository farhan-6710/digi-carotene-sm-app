import {
  statusColors,
  statusLabels,
  statusText,
} from "@/constants/posts/postsManagement";
import { REPORTS_TABLE } from "@/constants/reports/reportsTable";
import { formatPostedOn, formatReportTableDate } from "@/utils/reports/reportsFormat";
import { cn } from "@/lib/utils";

// One post under a client in the report
export function ReportsTableRow({ post, clientName }) {
  return (
    <div
      className={cn(
        "grid gap-3 px-4 py-3 sm:px-5 max-lg:space-y-2 lg:items-center lg:gap-4",
        REPORTS_TABLE.gridClass,
      )}
    >
      <div className="text-sm text-muted-foreground max-lg:hidden">
        {clientName}
      </div>

      <div className="text-sm text-foreground max-lg:text-xs">
        <span className="font-semibold tracking-wider text-muted-foreground lg:hidden">
          DATE{" "}
        </span>
        {formatReportTableDate(post.to_be_posted_date)}
      </div>

      <div className="font-mono text-sm text-muted-foreground max-lg:text-xs">
        <span className="font-semibold tracking-wider text-muted-foreground lg:hidden">
          TIME{" "}
        </span>
        {post.to_be_posted_time}
      </div>

      <div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${statusText[post.status]}`}
        >
          <span
            className={`size-2 rounded-full ${statusColors[post.status]}`}
          />
          {statusLabels[post.status]}
        </span>
      </div>

      <div className="text-sm text-muted-foreground max-lg:text-xs">
        <span className="font-semibold tracking-wider text-muted-foreground lg:hidden">
          POSTED ON{" "}
        </span>
        {formatPostedOn(post.posted_date, post.posted_time)}
      </div>
    </div>
  );
}
