import { useCallback, useMemo } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";

import { ProjectPostsTableRow } from "@/components/projects/ProjectPostsTableRow";
import {
  PROJECT_POSTS_BULK_GRID_CLASS,
  projectPostsColumns,
  projectPostsDirectoryConfig,
} from "@/constants/projects/projectPostsDirectory";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { PostStatusSelect } from "@/components/posts/PostStatusSelect";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { useBulkDelete } from "@/hooks/shared/useBulkDelete";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { Button } from "@/components/ui/button";
import { deletePostsByIds } from "@/services/posts/postMutationsService";

export function ProjectPostsTable({
  posts,
  isLoading,
  canDelete = false,
  addPostHref,
  reload,
  onOpenPost,
  onEditPost,
}) {
  const { filteredPosts, statusFilter, setStatusFilter } =
    useProjectPostsFilters(posts);

  const showBulk = canDelete && Boolean(reload);
  const visibleIds = useMemo(
    () => filteredPosts.map((post) => post.id),
    [filteredPosts],
  );
  const bulk = useBulkSelection(showBulk ? visibleIds : []);
  const selectedSet = useMemo(() => new Set(bulk.selectedIds), [bulk.selectedIds]);

  const deleteByIds = useCallback((ids) => deletePostsByIds(ids), []);
  const safeReload = reload ?? (async () => {});
  const { isDeleting, runBulkDelete } = useBulkDelete({
    deleteByIds,
    reload: safeReload,
    clearSelection: bulk.clear,
    successMessage: "Selected posts deleted.",
  });

  const columns = useBulkSelectColumns(projectPostsColumns, {
    enabled: showBulk,
    allVisibleSelected: bulk.allVisibleSelected,
    onToggleAllVisible: bulk.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: isLoading || filteredPosts.length === 0,
  });

  return (
    <DataTable
      title={projectPostsDirectoryConfig.title}
      description={projectPostsDirectoryConfig.description}
      gridClass={
        showBulk
          ? PROJECT_POSTS_BULK_GRID_CLASS
          : projectPostsDirectoryConfig.gridClass
      }
      columns={columns}
      emptyMessage={projectPostsDirectoryConfig.emptyMessage}
      isLoading={isLoading}
      isEmpty={filteredPosts.length === 0}
      count={filteredPosts.length}
      headerAside={
        <TableFilters
          title="Post filters"
          activeCount={statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0}
          leading={
            <>
              {showBulk ? (
                <BulkDeleteBar
                  selectedCount={bulk.selectedIds.length}
                  singularLabel="post"
                  pluralLabel="posts"
                  isDeleting={isDeleting}
                  onClear={bulk.clear}
                  onConfirmDelete={() => runBulkDelete(bulk.selectedIds)}
                />
              ) : null}
              {addPostHref ? (
                <Button asChild size="sm" className="w-full sm:w-auto">
                  <Link to={addPostHref}>
                    <Plus aria-hidden="true" />
                    Add Post
                  </Link>
                </Button>
              ) : null}
            </>
          }
        >
          <PostStatusSelect value={statusFilter} onChange={setStatusFilter} />
        </TableFilters>
      }
    >
      {filteredPosts.map((post) => (
        <ProjectPostsTableRow
          key={post.id}
          post={post}
          canDelete={showBulk}
          selected={selectedSet.has(post.id)}
          onToggleSelect={bulk.toggle}
          onOpenPost={onOpenPost}
          onEditPost={onEditPost}
        />
      ))}
    </DataTable>
  );
}
