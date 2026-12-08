import { Link } from "react-router";

import {
  PROJECT_COMMITMENTS_GRID_CLASS,
  projectCommitmentsColumns,
  projectCommitmentsDirectoryConfig,
} from "@/features/sm-projects/constants/projectCommitmentsDirectory";
import { ProjectCommitmentCells } from "@/features/sm-projects/components/ProjectCommitmentCells";
import type { ProjectCommitmentsTableProps } from "@/features/sm-projects/types/projectCommitments";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { cn } from "@/shared/lib/utils";

export function ProjectCommitmentsTable({
  rows,
  isLoading = false,
  dateFilterProps,
  viewAllPath,
  title = projectCommitmentsDirectoryConfig.title,
  description = projectCommitmentsDirectoryConfig.description,
  paginated = true,
  showRank = true,
  headerAsideExtra,
  filters,
  emptyMessage = projectCommitmentsDirectoryConfig.emptyMessage,
}: ProjectCommitmentsTableProps) {
  return (
    <DirectoryTable
      title={title}
      description={description}
      gridClass={PROJECT_COMMITMENTS_GRID_CLASS}
      columns={projectCommitmentsColumns}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={rows.length === 0}
      paginated={paginated}
      filters={filters}
      headerAside={
        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          {dateFilterProps ? (
            <ListingFiltersChrome
              title="Date filters"
              activeCount={1}
              className="w-full sm:w-auto"
            >
              <DateFiltersTwo {...dateFilterProps} />
            </ListingFiltersChrome>
          ) : null}
          {headerAsideExtra}
          {viewAllPath ? (
            <Link
              to={viewAllPath}
              className="text-sm font-medium text-primary hover:underline"
            >
              View all <span aria-hidden="true">↗</span>
            </Link>
          ) : null}
        </div>
      }
    >
      {rows.map((row, index) => (
        <DirectoryTableRow
          key={row.id}
          to={row.detailPath}
          className={cn(
            "grid items-center gap-4 px-4 py-3 sm:px-5",
            PROJECT_COMMITMENTS_GRID_CLASS,
            showRank && index === 0 && "bg-primary/5",
          )}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              {showRank ? (
                <span
                  className={cn(
                    "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold shadow-2xs",
                    index === 0
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {index + 1}
                </span>
              ) : null}
              <span className="truncate">{row.projectName}</span>
            </div>
            {row.clientName ? (
              <p
                className={cn(
                  "mt-0.5 truncate text-xs text-muted-foreground",
                  showRank && "pl-7",
                )}
              >
                {row.clientName}
              </p>
            ) : null}
          </div>
          <ProjectCommitmentCells
            row={row}
            emphasize={showRank && index === 0}
          />
        </DirectoryTableRow>
      ))}
    </DirectoryTable>
  );
}
