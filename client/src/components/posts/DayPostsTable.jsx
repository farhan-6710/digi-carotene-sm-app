import { useCallback, useMemo } from "react";

import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { DayPostsTableRow } from "@/components/posts/DayPostsTableRow";
import { PostStatusSelect } from "@/components/posts/PostStatusSelect";
import {
  DAY_POSTS_BULK_GRID_CLASS,
  dayPostsColumns,
  dayPostsDirectoryConfig,
} from "@/constants/posts/dayPostsDirectory";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { useBulkDelete } from "@/hooks/shared/useBulkDelete";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { deletePostsByIds } from "@/services/posts/postMutationsService";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";

export function DayPostsTable({
  posts,
  projects,
  isLoading,
  canDelete = false,
  reload,
  selectedClientIds,
  selectedProjectIds,
  onClientChange,
  onProjectChange,
  onOpenPost,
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

  const columns = useBulkSelectColumns(dayPostsColumns, {
    enabled: showBulk,
    allVisibleSelected: bulk.allVisibleSelected,
    onToggleAllVisible: bulk.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: isLoading || filteredPosts.length === 0,
  });

  return (
    <DataTable
      title={dayPostsDirectoryConfig.title}
      description={dayPostsDirectoryConfig.description}
      gridClass={
        showBulk ? DAY_POSTS_BULK_GRID_CLASS : dayPostsDirectoryConfig.gridClass
      }
      columns={columns}
      emptyMessage={dayPostsDirectoryConfig.emptyMessage}
      isLoading={isLoading}
      isEmpty={filteredPosts.length === 0}
      headerAside={
        showBulk ? (
          <BulkDeleteBar
            selectedCount={bulk.selectedIds.length}
            singularLabel="post"
            pluralLabel="posts"
            isDeleting={isDeleting}
            onClear={bulk.clear}
            onConfirmDelete={() => runBulkDelete(bulk.selectedIds)}
          />
        ) : null
      }
      filters={
        <TableFilters
          title="Day post filters"
          activeCount={
            selectedClientIds.length +
            selectedProjectIds.length +
            (statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0)
          }
          filterCount={3}
          className="w-full"
        >
          <ClientProjectFilters
            projects={projects}
            selectedClientIds={selectedClientIds}
            selectedProjectIds={selectedProjectIds}
            onClientChange={onClientChange}
            onProjectChange={onProjectChange}
          />
          <PostStatusSelect value={statusFilter} onChange={setStatusFilter} />
        </TableFilters>
      }
    >
      {filteredPosts.map((post) => (
        <DayPostsTableRow
          key={post.id}
          post={post}
          canDelete={showBulk}
          selected={selectedSet.has(post.id)}
          onToggleSelect={bulk.toggle}
          onOpenPost={onOpenPost}
        />
      ))}
    </DataTable>
  );
}
