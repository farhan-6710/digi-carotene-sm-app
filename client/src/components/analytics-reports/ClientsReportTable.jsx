import { statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { ClientsReportTableRow } from "@/components/analytics-reports/ClientsReportTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { TablePagination } from "@/components/shared/TablePagination";
import { CLIENTS_REPORT_TABLE } from "@/constants/analytics-reports/clientsReportTable";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { cutSummaries } from "@/utils/analytics-reports/cutSummaries";

const STATUS_OPTIONS = statusOptions.map((status) => ({ value: status, label: statusLabels[status] }));

// The posts of the report, grouped by client, with 30 posts on a page. Without a range it asks for one
export function ClientsReportTable({ summaries, isLoading, hasRange, periodLabel, statuses, onStatusesChange }) {
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total: summaries.reduce((sum, summary) => sum + summary.posts.length, 0),
    resetKey: `${periodLabel} ${statuses.join()}`,
  });

  return (
    <DataTable
      title={CLIENTS_REPORT_TABLE.title}
      description={
        hasRange
          ? `Posts with to-be-posted dates between ${periodLabel}, sorted by most posted clients first.`
          : "Select a date range above to view client posts."
      }
      gridClass={CLIENTS_REPORT_TABLE.gridClass}
      columns={CLIENTS_REPORT_TABLE.columns}
      emptyPicture="no-results"
      emptyMessage={
        hasRange
          ? "No client posts found for the selected range and filters."
          : "Select a date range above to populate this table."
      }
      isLoading={isLoading}
      contentOf={`${periodLabel} ${page}`}
      isEmpty={summaries.length === 0}
      actions={
        <FilterMenu label="Status" options={STATUS_OPTIONS} value={statuses} onChange={onStatusesChange} />
      }
      paginated={false}
      footer={pageCount > 1 ? <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} /> : undefined}
    >
      {cutSummaries(summaries, start, end).map((summary) => (
        <div key={summary.clientName}>
          <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 px-4 py-3 sm:px-5">
            <span className="text-sm font-semibold text-foreground">{summary.clientName}</span>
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
