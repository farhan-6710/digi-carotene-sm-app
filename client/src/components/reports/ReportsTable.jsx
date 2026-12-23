import { statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { ReportsTableRow } from "@/components/reports/ReportsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { REPORTS_TABLE } from "@/constants/reports/reportsTable";

const STATUS_OPTIONS = statusOptions.map((status) => ({ value: status, label: statusLabels[status] }));

// The posts of the report, grouped by client. Without a range it asks for one
export function ReportsTable({ summaries, isLoading, hasRange, periodLabel, statuses, onStatusesChange }) {
  return (
    <DataTable
      title={REPORTS_TABLE.title}
      description={
        hasRange
          ? `Posts with to-be-posted dates between ${periodLabel}, sorted by most posted clients first.`
          : "Select a date range above to view client posts."
      }
      gridClass={REPORTS_TABLE.gridClass}
      columns={REPORTS_TABLE.columns}
      emptyMessage={
        hasRange
          ? "No client posts found for the selected range and filters."
          : "Select a date range above to populate this table."
      }
      isLoading={isLoading}
      isEmpty={summaries.length === 0}
      actions={
        <FilterMenu label="Status" options={STATUS_OPTIONS} value={statuses} onChange={onStatusesChange} />
      }
    >
      {summaries.map((summary) => (
        <div key={summary.clientName}>
          <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 px-6 py-3">
            <span className="text-sm font-semibold text-foreground">{summary.clientName}</span>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>{summary.totalPosts} posts</span>
              <span>{summary.postedCount} posted</span>
              <span>{summary.scheduledCount} scheduled</span>
              <span>{summary.inProgressCount} in progress</span>
            </div>
          </div>

          {summary.posts.map((post) => (
            <ReportsTableRow key={post.id} post={post} clientName={summary.clientName} />
          ))}
        </div>
      ))}
    </DataTable>
  );
}
