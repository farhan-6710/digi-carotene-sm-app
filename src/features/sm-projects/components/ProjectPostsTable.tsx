import { useCallback, useMemo } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";

import { ProjectPostsTableRow } from "@/features/sm-projects/components/ProjectPostsTableRow";
import {
  PROJECT_POSTS_BULK_GRID_CLASS,
  projectPostsColumns,
  projectPostsDirectoryConfig,
} from "@/features/sm-projects/constants/projectPostsDirectory";
import { useProjectPostsFilters } from "@/features/sm-projects/hooks/useProjectPostsFilters";
import type { ProjectPostsTableProps } from "@/features/sm-projects/types/projectDetail";
import { PostStatusSelect } from "@/features/posts-management/components/PostStatusSelect";
import { POST_STATUS_SELECT_ALL } from "@/features/posts-management/constants/postStatusSelect";
import { DirectoryBulkDeleteBar } from "@/shared/components/DirectoryBulkDeleteBar";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { useDirectoryBulkDelete } from "@/shared/hooks/useDirectoryBulkDelete";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";
import { useDirectoryBulkSelection } from "@/shared/hooks/useDirectoryBulkSelection";
import { Button } from "@/shared/ui/button";
import { deletePostsByIds } from "@/services/posts/postMutationsService";

export function ProjectPostsTable({
  posts,
  isLoading,
  canDelete = false,
  addPostHref,
  reload,
  onOpenPost,
  onEditPost,
}: ProjectPostsTableProps) {
  const { filteredPosts, statusFilter, setStatusFilter } =
    useProjectPostsFilters(posts);

  const showBulk = canDelete && Boolean(reload);
  const visibleIds = useMemo(
    () => filteredPosts.map((post) => post.id),
    [filteredPosts],
  );
  const bulk = useDirectoryBulkSelection(showBulk ? visibleIds : []);
  const selectedSet = useMemo(() => new Set(bulk.selectedIds), [bulk.selectedIds]);

  const deleteByIds = useCallback((ids: string[]) => deletePostsByIds(ids), []);
  const safeReload = reload ?? (async () => {});
  const { isDeleting, runBulkDelete } = useDirectoryBulkDelete({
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
    <DirectoryTable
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
        <ListingFiltersChrome
          title="Post filters"
          activeCount={statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0}
          leading={
            <>
              {showBulk ? (
                <DirectoryBulkDeleteBar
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
        </ListingFiltersChrome>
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
    </DirectoryTable>
  );
}
