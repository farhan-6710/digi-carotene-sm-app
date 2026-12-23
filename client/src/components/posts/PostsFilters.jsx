import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";

// The Filter button above every list of posts. filters: from usePostsFilterParams. size: as in TableFilters
export function PostsFilters({ projects, filters, size }) {
  return (
    <TableFilters activeCount={filters.activeCount} size={size}>
      <ClientProjectFilters
        projects={projects}
        selectedClientIds={filters.clientIds}
        selectedProjectIds={filters.projectIds}
        onClientChange={filters.setClientIds}
        onProjectChange={filters.setProjectIds}
      />
      <PostStatusFilter value={filters.status} onChange={filters.setStatus} />
    </TableFilters>
  );
}
