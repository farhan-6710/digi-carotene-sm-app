import {
  statusColors,
  statusLabels,
  statusText,
} from "@/constants/posts/postsManagement";
import { CLIENTS_REPORT_TABLE } from "@/constants/analytics-reports/clientsReportTable";
import { formatPostedOn, formatReportTableDate } from "@/utils/analytics-reports/clientsReportFormat";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { cn } from "@/lib/utils";

// One post under a client in the report
export function ClientsReportTableRow({ post, clientName }) {
  return (
    <div
      className={cn(
        "grid items-center gap-4 px-4 py-3 max-md:border-t max-md:border-border/60 sm:px-5",
        CLIENTS_REPORT_TABLE.gridClass,
      )}
    >
      {/* On a phone the client stands only once, above its posts */}
      <div className="text-sm text-muted-foreground max-md:hidden">
        {clientName}
      </div>

      <div className="text-sm text-foreground">
        {formatReportTableDate(post.to_be_posted_date)}
      </div>

      <div className="text-sm text-muted-foreground">
        {post.to_be_posted_time && keepTimeTogether(post.to_be_posted_time)}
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
