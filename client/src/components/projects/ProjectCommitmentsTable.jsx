import { Link } from "react-router";

import {
  PROJECT_COMMITMENTS_GRID_CLASS,
  PROJECT_COMMITMENTS_COLUMNS,
  PROJECT_COMMITMENTS_TABLE,
} from "@/constants/projects/projectCommitmentsTable";
import { ProjectCommitmentCells } from "@/components/projects/ProjectCommitmentCells";
import { DateFilters } from "@/components/shared/DateFilters";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { TableFilters } from "@/components/shared/TableFilters";
import { cn } from "@/lib/utils";

// How many posts of each type are promised for every project
export function ProjectCommitmentsTable({
  rows,
  isLoading = false,
  dateFilterProps,
  viewAllPath,
  title = PROJECT_COMMITMENTS_TABLE.title,
  description = PROJECT_COMMITMENTS_TABLE.description,
  paginated = true,
  showRank = true,
  headerAsideExtra,
  filters,
  emptyMessage = PROJECT_COMMITMENTS_TABLE.emptyMessage,
}) {
  return (
    <DataTable
      title={title}
      description={description}
      gridClass={PROJECT_COMMITMENTS_GRID_CLASS}
      columns={PROJECT_COMMITMENTS_COLUMNS}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={rows.length === 0}
      paginated={paginated}
      filters={filters}
      headerAside={
        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          {dateFilterProps ? (
            <TableFilters
              title="Date filters"
              activeCount={1}
              className="w-full sm:w-auto"
            >
              <DateFilters {...dateFilterProps} />
            </TableFilters>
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
        <DataTableRow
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
        </DataTableRow>
      ))}
    </DataTable>
  );
}
