import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";

// The Filter button above every list of posts. filters: from usePostsFilterParams
export function PostsFilters({ projects, filters }) {
  return (
    <TableFilters activeCount={filters.activeCount}>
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
