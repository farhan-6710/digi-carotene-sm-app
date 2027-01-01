import { statusLabels, statusOptions } from "@/constants/posts/postChoices";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { ClientsReportTableRow } from "@/components/analytics-reports/ClientsReportTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { TablePagination } from "@/components/shared/TablePagination";
import { CLIENTS_REPORT_TABLE } from "@/constants/analytics-reports/clientsReportTable";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { cutSummaries } from "@/utils/analytics-reports/cutSummaries";
import { TABLE_GROUP_CLASS } from "@/constants/shared/tableHeader";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = statusOptions.map((status) => ({ value: status, label: statusLabels[status] }));

// The posts of the report, grouped by client, with 30 posts on a page.
export function ClientsReportTable({ summaries, isLoading, periodLabel, statuses, onStatusesChange }) {
  const total = summaries.reduce((sum, summary) => sum + summary.posts.length, 0);
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total,
    resetKey: `${periodLabel} ${statuses.join()}`,
  });

  return (
    <DataTable
      title={CLIENTS_REPORT_TABLE.title}
      description={`Posts planned for ${periodLabel}. The clients with the most posts out come first.`}
      gridClass={CLIENTS_REPORT_TABLE.gridClass}
      columns={CLIENTS_REPORT_TABLE.columns}
      emptyPicture="no-results"
      emptyMessage="No posts match this period and status."
      isLoading={isLoading}
      contentOf={`${periodLabel} ${page}`}
      isEmpty={summaries.length === 0}
      actions={
        <FilterMenu hasNameInside label="Status" options={STATUS_OPTIONS} value={statuses} onChange={onStatusesChange} />
      }
      paginated={false}
      footer={
        pageCount > 1 ? (
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} total={total} />
        ) : undefined
      }
    >
      {cutSummaries(summaries, start, end).map((summary) => (
        <div key={summary.clientName}>
          <div className={cn("flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-card py-2", TABLE_GROUP_CLASS)}>
            <span className="font-semibold">{summary.clientName}</span>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>{summary.totalPosts} posts</span>
              <span>{summary.postedCount} posted</span>
              <span>{summary.scheduledCount} scheduled</span>
              <span>{summary.inProgressCount} in progress</span>
            </div>
          </div>

          {summary.posts.map((post) => (
            <ClientsReportTableRow key={post.id} post={post} clientName={summary.clientName} />
          ))}
        </div>
      ))}
    </DataTable>
  );
}
