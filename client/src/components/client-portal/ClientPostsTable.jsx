import { ClientPostsTableRow } from "@/components/client-portal/ClientPostsTableRow";
import { clientPostsDirectoryConfig } from "@/constants/client-portal/postsDirectory";
import { PostStatusSelect } from "@/components/posts/PostStatusSelect";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { DataTable } from "@/components/shared/DataTable";

export function ClientPostsTable({
  posts,
  isLoading,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
}) {
  const hasStatusFilter = statusFilter !== POST_STATUS_SELECT_ALL;

  return (
    <DataTable
      title={clientPostsDirectoryConfig.title}
      description={clientPostsDirectoryConfig.description}
      gridClass={clientPostsDirectoryConfig.gridClass}
      columns={clientPostsDirectoryConfig.columns}
      emptyMessage={
        searchQuery.trim() || hasStatusFilter
          ? "No posts match those filters."
          : clientPostsDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={posts.length === 0}
      headerAside={
        <TableFilters
          title="Post filters"
          activeCount={hasStatusFilter ? 1 : 0}
          search={
            <TableSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search posts"
              disabled={isLoading}
            />
          }
        >
          <PostStatusSelect
            value={statusFilter}
            onChange={onStatusFilterChange}
            disabled={isLoading}
          />
        </TableFilters>
      }
    >
      {posts.map((post) => (
        <ClientPostsTableRow key={post.id} post={post} />
      ))}
    </DataTable>
  );
}
