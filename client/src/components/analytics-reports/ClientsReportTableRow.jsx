import { DataTableRow } from "@/components/shared/DataTableRow";
import { statusLabels } from "@/constants/posts/postChoices";
import { CLIENTS_REPORT_TABLE } from "@/constants/analytics-reports/clientsReportTable";
import { formatPostedOn } from "@/utils/analytics-reports/clientsReportFormat";
import { cn } from "@/lib/utils";
import { POST_COLORS } from "@/utils/posts/postColor";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { formatDate } from "@/utils/shared/formatDate";

// One post under a client in the report
export function ClientsReportTableRow({ post, clientName }) {
  return (
    <DataTableRow className={cn("border-t", CLIENTS_REPORT_TABLE.gridClass)}>
      {/* On a phone the client stands only once, above its posts */}
      <div className="text-muted-foreground max-md:hidden">
        {clientName}
      </div>

      <div className="tabular-nums">
        {formatDate(post.to_be_posted_date)}
      </div>

      <div className="text-muted-foreground">
        {post.to_be_posted_time && keepTimeTogether(post.to_be_posted_time)}
      </div>

      <div>
        <span
          className="inline-flex items-center gap-2"
        >
          <span
            className="size-2 rounded-full" style={{ backgroundColor: POST_COLORS[post.status] }}
          />
          {statusLabels[post.status]}
        </span>
      </div>

      <div className="text-muted-foreground">
        {formatPostedOn(post.posted_date, post.posted_time)}
      </div>
    </DataTableRow>
  );
}
