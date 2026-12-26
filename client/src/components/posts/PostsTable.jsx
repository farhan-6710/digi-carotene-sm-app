import { DeletePostsBar } from "@/components/posts/DeletePostsBar";
import { PostsTableRow } from "@/components/posts/PostsTableRow";
import { SetPostsStatusMenu } from "@/components/posts/SetPostsStatusMenu";
import { DataTable } from "@/components/shared/DataTable";
import { POSTS_TABLE } from "@/constants/posts/postsTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermission } from "@/hooks/shared/usePermission";

// A list of posts. Who may change posts can change the status in a row, or tick several posts to change or delete them.
// A post that this person may neither change nor delete can't be ticked.
// isOneDay: all are of the same day, so only the time is shown. contentOf: see DataTable. actions: such as the filters
export function PostsTable({ title, description, emptyPicture, emptyMessage, emptyAction, posts, isLoading, isOneDay, contentOf, actions }) {
  const { can } = usePermission();
  const canSelect = can("posts.update") || can("posts.delete");
  const canUpdate = (post) => can("posts.update", post);
  const canDelete = (post) => can("posts.delete", post);
  const selectable = canSelect ? posts.filter((post) => canUpdate(post) || canDelete(post)) : [];

  const selection = useBulkSelection(selectable.map((post) => post.id));
  const columns = useBulkSelectColumns(POSTS_TABLE.columns, {
    enabled: canSelect,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: selectable.length === 0,
  });
  const gridClass = canSelect ? POSTS_TABLE.bulkGridClass : POSTS_TABLE.gridClass;
  const selectedPosts = selectable.filter((post) => selection.isSelected(post.id));
  const updateIds = selectedPosts.filter(canUpdate).map((post) => post.id);
  const deleteIds = selectedPosts.filter(canDelete).map((post) => post.id);
  const hasSelection = selectedPosts.length > 0;

  // Say which of the ticked posts are left out
  const limits = [
    can("posts.update") && updateIds.length < selectedPosts.length && `change ${updateIds.length}`,
    can("posts.delete") && deleteIds.length < selectedPosts.length && `delete ${deleteIds.length}`,
  ].filter(Boolean);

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
          {limits.length > 0 ? (
            <span role="status" className="text-xs text-muted-foreground">
              You may only {limits.join(" and ")} of these {selectedPosts.length}
            </span>
          ) : null}
          {updateIds.length > 0 ? <SetPostsStatusMenu selectedIds={updateIds} onDone={selection.clear} /> : null}
          <DeletePostsBar selectedIds={deleteIds} onClear={selection.clear} />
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
          canUpdate={canUpdate(post)}
          isSelected={selection.isSelected(post.id)}
          canSelect={selectable.includes(post)}
          onToggleSelect={canSelect ? selection.toggle : undefined}
        />
      ))}
    </DataTable>
  );
}
