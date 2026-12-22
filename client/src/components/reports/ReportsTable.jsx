import { PostStatusFilter } from "@/components/reports/PostStatusFilter";
import { ReportsTableRow } from "@/components/reports/ReportsTableRow";
import { reportsDirectoryConfig } from "@/constants/reports/reportsDirectory";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";

export function ReportsTable({
  summaries,
  isLoading,
  hasGenerated,
  periodLabel,
  statusFilterOptions,
  showAll,
  activeStatuses,
  onToggleStatusFilter,
}) {
  return (
    <DataTable
      title={reportsDirectoryConfig.title}
      description={
        hasGenerated
          ? `Posts with to-be-posted dates between ${periodLabel}, sorted by most posted clients first.`
          : "Select a date range above to view client posts."
      }
      gridClass={reportsDirectoryConfig.gridClass}
      columns={[...reportsDirectoryConfig.columns]}
      emptyMessage={
        !hasGenerated
          ? "Select a date range above to populate this table."
          : "No client posts found for the selected range and filters."
      }
      isLoading={isLoading}
      isEmpty={!hasGenerated || summaries.length === 0}
      headerAside={
        <TableFilters
          title="Report filters"
          activeCount={showAll ? 0 : activeStatuses.length}
          className="w-full"
        >
          <PostStatusFilter
            options={statusFilterOptions}
            showAll={showAll}
            activeStatuses={activeStatuses}
            onToggle={onToggleStatusFilter}
          />
        </TableFilters>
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

          {summary.posts.map((row) => (
            <ReportsTableRow key={row.id} row={row} clientName={summary.clientName} />
          ))}
        </div>
      ))}
    </DataTable>
  );
}
