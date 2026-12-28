import { PromisedPostsTableRow } from "@/components/projects/PromisedPostsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { PROMISED_POSTS_COLUMNS, PROMISED_POSTS_GRID_CLASS } from "@/constants/projects/promisedPosts";

// What every social media project promised for this month and how far it is. rows: { project, progress }
export function PromisedPostsTable({ rows, isLoading, filters, emptyPicture, emptyMessage }) {
  return (
    <DataTable
      title="Promised posts"
      description="A project is behind when its bar ends before the line."
      gridClass={PROMISED_POSTS_GRID_CLASS}
      columns={PROMISED_POSTS_COLUMNS}
      count={isLoading ? undefined : rows.length}
      isLoading={isLoading}
      isEmpty={rows.length === 0}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      actions={filters}
      contentMinWidthPx={960}
    >
      {rows.map(({ project, progress }) => (
        <PromisedPostsTableRow key={project.id} project={project} progress={progress} />
      ))}
    </DataTable>
  );
}
