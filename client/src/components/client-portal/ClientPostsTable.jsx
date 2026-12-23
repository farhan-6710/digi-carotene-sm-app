import { ClientPostsTableRow } from "@/components/client-portal/ClientPostsTableRow";
import { CLIENT_POSTS_TABLE } from "@/constants/client-portal/postsTable";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { DataTable } from "@/components/shared/DataTable";

// The posts of the client, view only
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
      title={CLIENT_POSTS_TABLE.title}
      description={CLIENT_POSTS_TABLE.description}
      gridClass={CLIENT_POSTS_TABLE.gridClass}
      columns={CLIENT_POSTS_TABLE.columns}
      emptyPicture={searchQuery.trim() || hasStatusFilter ? "nothing-found" : "no-posts"}
      emptyMessage={
        searchQuery.trim() || hasStatusFilter
          ? "No posts match those filters."
          : CLIENT_POSTS_TABLE.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={posts.length === 0}
      actions={
        <TableFilters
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
          <PostStatusFilter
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
