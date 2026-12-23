import { CommitmentsTableRow } from "@/components/projects/CommitmentsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { COMMITMENTS_COLUMNS, COMMITMENTS_GRID_CLASS } from "@/constants/projects/projectCommitments";

// What every social media project promised for this month and how far it is. rows: { project, progress }
export function CommitmentsTable({ rows, isLoading, filters, emptyMessage }) {
  return (
    <DataTable
      title="Promised posts"
      description="The line in the bar is where the project should be today."
      gridClass={COMMITMENTS_GRID_CLASS}
      columns={COMMITMENTS_COLUMNS}
      count={isLoading ? undefined : rows.length}
      isLoading={isLoading}
      isEmpty={rows.length === 0}
      emptyMessage={emptyMessage}
      actions={filters}
      contentMinWidthPx={960}
    >
      {rows.map(({ project, progress }) => (
        <CommitmentsTableRow key={project.id} project={project} progress={progress} />
      ))}
    </DataTable>
  );
}
