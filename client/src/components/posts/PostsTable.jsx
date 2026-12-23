import { DeletePostsBar } from "@/components/posts/DeletePostsBar";
import { PostsTableRow } from "@/components/posts/PostsTableRow";
import { SetPostsStatusMenu } from "@/components/posts/SetPostsStatusMenu";
import { DataTable } from "@/components/shared/DataTable";
import { POSTS_TABLE } from "@/constants/posts/postsTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermissions } from "@/hooks/shared/usePermissions";

// A list of posts. Who may change posts can change the status in a row, or tick several posts to change or delete them.
// isOneDay: all are of the same day, so only the time is shown. contentOf: see DataTable. actions: such as the filters
export function PostsTable({ title, description, emptyPicture, emptyMessage, emptyAction, posts, isLoading, isOneDay, contentOf, actions }) {
  const canUpdate = usePermissions().can("posts.update");
  const canDelete = usePermissions().can("posts.delete");
  const canSelect = canUpdate || canDelete;

  const selection = useBulkSelection(canSelect ? posts.map((post) => post.id) : []);
  const columns = useBulkSelectColumns(POSTS_TABLE.columns, {
    enabled: canSelect,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: posts.length === 0,
  });
  const gridClass = canSelect ? POSTS_TABLE.bulkGridClass : POSTS_TABLE.gridClass;
  const hasSelection = selection.selectedIds.length > 0;

  return (
    <DataTable
      title={title}
      description={description}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      emptyAction={emptyAction}
      gridClass={gridClass}
      columns={columns}
      isLoading={isLoading}
      contentOf={contentOf}
      isEmpty={posts.length === 0}
      count={isLoading ? undefined : posts.length}
      actions={
        <>
          {canUpdate && hasSelection ? (
            <SetPostsStatusMenu selectedIds={selection.selectedIds} onDone={selection.clear} />
          ) : null}
          {canDelete ? <DeletePostsBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null}
          {hasSelection ? null : actions}
        </>
      }
    >
      {posts.map((post) => (
        <PostsTableRow
          key={post.id}
          post={post}
          gridClass={gridClass}
          isOneDay={isOneDay}
          canUpdate={canUpdate}
          isSelected={selection.isSelected(post.id)}
          onToggleSelect={canSelect ? selection.toggle : undefined}
        />
      ))}
    </DataTable>
  );
}
