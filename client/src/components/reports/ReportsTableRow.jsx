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
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        REPORTS_TABLE.gridClass,
      )}
    >
      <div className="text-sm text-muted-foreground">
        {clientName}
      </div>

      <div className="text-sm text-foreground">
        {formatReportTableDate(post.to_be_posted_date)}
      </div>

      <div className="text-sm text-muted-foreground">
        {post.to_be_posted_time}
      </div>

      <div>
        <span
          className={`inline-flex items-center gap-2 text-sm font-medium ${statusText[post.status]}`}
        >
          <span
            className={`size-2 rounded-full ${statusColors[post.status]}`}
          />
          {statusLabels[post.status]}
        </span>
      </div>

      <div className="text-sm text-muted-foreground">
        {formatPostedOn(post.posted_date, post.posted_time)}
      </div>
    </div>
  );
}
