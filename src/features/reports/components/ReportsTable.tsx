import { Link, useSearchParams } from "react-router";

import { PostStatusFilter } from "@/shared/components/PostStatusFilter";
import { ReportsTableRow } from "@/features/reports/components/ReportsTableRow";
import { reportsDirectoryConfig } from "@/features/reports/constants/reportsDirectory";
import { buildClientReportPath, encodeClientReportId } from "@/features/reports/utils/reportsPaths";
import type { ReportsTableProps } from "@/features/reports/types/components";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";

export function ReportsTable({
  summaries,
  isLoading,
  hasGenerated,
  periodLabel,
  statusFilterOptions,
  showAll,
  activeStatuses,
  onToggleStatusFilter,
}: ReportsTableProps) {
  const [searchParams] = useSearchParams();

  return (
    <DirectoryTable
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
        <ListingFiltersChrome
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
        </ListingFiltersChrome>
      }
    >
      {summaries.map((summary) => (
        <div key={summary.clientName}>
          <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 px-6 py-3">
            <Link
              to={buildClientReportPath(
                encodeClientReportId(summary.clientName),
                searchParams,
              )}
              className="text-sm font-semibold text-foreground transition hover:text-primary"
            >
              {summary.clientName}
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>{summary.totalPosts} posts</span>
              <span>{summary.postedCount} posted</span>
              <span>{summary.scheduledCount} scheduled</span>
              <span>{summary.notPostedCount} editing</span>
            </div>
          </div>

          {summary.posts.map((row) => (
            <ReportsTableRow key={row.id} row={row} clientName={summary.clientName} />
          ))}
        </div>
      ))}
    </DirectoryTable>
  );
}
