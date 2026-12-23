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
// periodProps: from usePeriod, when the table has its own period. addButton: adds a post, on a phone
export function ProjectPostsTable({ posts, canDelete = false, getPostPath, periodProps, addButton }) {
  const { filteredPosts, statusFilter, setStatusFilter } = useProjectPostsFilters(posts);
  const isFiltered = statusFilter !== POST_STATUS_SELECT_ALL;
  const selection = useBulkSelection(canDelete ? filteredPosts.map((post) => post.id) : []);
  const columns = useBulkSelectColumns(PROJECT_POSTS_TABLE.columns, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: filteredPosts.length === 0,
  });

  return (
    <DataTable
      title="Posts"
      gridClass={canDelete ? PROJECT_POSTS_TABLE.bulkGridClass : PROJECT_POSTS_TABLE.gridClass}
      columns={columns}
      emptyPicture={isFiltered ? "nothing-found" : "no-posts"}
      emptyMessage={isFiltered ? "No posts with this status." : "No posts in this period."}
      isEmpty={filteredPosts.length === 0}
      count={filteredPosts.length}
      actions={
        <>
          {canDelete ? <DeletePostsBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null}
          {periodProps ? <PeriodPicker {...periodProps} /> : null}
          {/* Without shrink-0 the button next to it would cover it on a phone */}
          <div className="shrink-0">
            <TableFilters activeCount={isFiltered ? 1 : 0}>
              <PostStatusFilter value={statusFilter} onChange={setStatusFilter} />
            </TableFilters>
          </div>
          {addButton}
        </>
      }
    >
      {filteredPosts.map((post) => (
        <ProjectPostsTableRow
          key={post.id}
          post={post}
          isSelected={selection.isSelected(post.id)}
          onToggleSelect={canDelete ? selection.toggle : undefined}
          to={getPostPath?.(post.id)}
        />
      ))}
    </DataTable>
  );
}
