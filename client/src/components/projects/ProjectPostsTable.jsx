import { ProjectPostsTableRow } from "@/components/projects/ProjectPostsTableRow";
import { DeletePostsBar } from "@/components/posts/DeletePostsBar";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { DataTable } from "@/components/shared/DataTable";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TableFilters } from "@/components/shared/TableFilters";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { PROJECT_POSTS_TABLE } from "@/constants/projects/projectPostsTable";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The posts of a project. getPostPath: gives the address of a post, when a click on a row should open it.
// canDelete: says for one post if this person may delete it. Without it there are no check boxes.
// periodProps: from usePeriod, when the table has its own period
export function ProjectPostsTable({ posts, canDelete, getPostPath, periodProps }) {
  const { filteredPosts, statusFilter, setStatusFilter } = useProjectPostsFilters(posts);
  const isFiltered = statusFilter !== POST_STATUS_SELECT_ALL;
  const deletableIds = canDelete ? filteredPosts.filter(canDelete).map((post) => post.id) : [];
  const selection = useBulkSelection(deletableIds);
  const columns = useBulkSelectColumns(PROJECT_POSTS_TABLE.columns, {
    enabled: Boolean(canDelete),
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: deletableIds.length === 0,
  });

  return (
    <DataTable
      title="Posts"
      gridClass={canDelete ? PROJECT_POSTS_TABLE.bulkGridClass : PROJECT_POSTS_TABLE.gridClass}
      columns={columns}
      emptyPicture={isFiltered ? "nothing-found" : "no-posts"}
      emptyMessage={isFiltered ? "No posts with this status." : "No posts in this period."}
      isEmpty={filteredPosts.length === 0}
      contentOf={JSON.stringify(periodProps?.value)}
      count={filteredPosts.length}
      actions={
        <>
          {canDelete ? <DeletePostsBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null}
          {periodProps ? <PeriodPicker {...periodProps} /> : null}
          <TableFilters activeCount={isFiltered ? 1 : 0}>
            <PostStatusFilter value={statusFilter} onChange={setStatusFilter} />
          </TableFilters>
        </>
      }
    >
      {filteredPosts.map((post) => (
        <ProjectPostsTableRow
          key={post.id}
          post={post}
          isSelected={selection.isSelected(post.id)}
          canSelect={deletableIds.includes(post.id)}
          onToggleSelect={canDelete ? selection.toggle : undefined}
          to={getPostPath?.(post.id)}
        />
      ))}
    </DataTable>
  );
}
