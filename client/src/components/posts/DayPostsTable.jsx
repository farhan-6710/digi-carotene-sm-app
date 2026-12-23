import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { DayPostsTableRow } from "@/components/posts/DayPostsTableRow";
import { DeletePostsBar } from "@/components/posts/DeletePostsBar";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { DAY_POSTS_TABLE } from "@/constants/posts/dayPostsTable";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";

// The posts of one day, with the filters and a checkbox per row for those who may delete
export function DayPostsTable({ posts, projects, canDelete, filters }) {
  const { filteredPosts, statusFilter, setStatusFilter } = useProjectPostsFilters(posts);
  const selection = useBulkSelection(canDelete ? filteredPosts.map((post) => post.id) : []);
  const columns = useBulkSelectColumns(DAY_POSTS_TABLE.columns, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: filteredPosts.length === 0,
  });

  return (
    <DataTable
      title={DAY_POSTS_TABLE.title}
      description={DAY_POSTS_TABLE.description}
      gridClass={canDelete ? DAY_POSTS_TABLE.bulkGridClass : DAY_POSTS_TABLE.gridClass}
      columns={columns}
      emptyMessage={DAY_POSTS_TABLE.emptyMessage}
      isEmpty={filteredPosts.length === 0}
      headerAside={
        canDelete ? (
          <DeletePostsBar selectedIds={selection.selectedIds} onClear={selection.clear} />
        ) : null
      }
      filters={
        <TableFilters
          title="Day post filters"
          activeCount={
            filters.selectedClientIds.length +
            filters.selectedProjectIds.length +
            (statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0)
          }
          filterCount={3}
          className="w-full"
        >
          <ClientProjectFilters
            projects={projects}
            selectedClientIds={filters.selectedClientIds}
            selectedProjectIds={filters.selectedProjectIds}
            onClientChange={filters.setSelectedClientIds}
            onProjectChange={filters.setSelectedProjectIds}
          />
          <PostStatusFilter value={statusFilter} onChange={setStatusFilter} />
        </TableFilters>
      }
    >
      {filteredPosts.map((post) => (
        <DayPostsTableRow
          key={post.id}
          post={post}
          canDelete={canDelete}
          selected={selection.isSelected(post.id)}
          onToggleSelect={selection.toggle}
        />
      ))}
    </DataTable>
  );
}
