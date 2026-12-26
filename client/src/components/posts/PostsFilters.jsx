import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { usePermission } from "@/hooks/shared/usePermission";

// The Filter button above every list of posts. filters: from usePostsFilterParams. size: as in TableFilters.
// Without access to the projects there is nothing to pick a client or project from
export function PostsFilters({ projects, filters, size }) {
  const { can } = usePermission();

  return (
    <TableFilters activeCount={filters.activeCount} size={size}>
      {can("projects.read") ? (
        <ClientProjectFilters
          projects={projects}
          selectedClientIds={filters.clientIds}
          selectedProjectIds={filters.projectIds}
          onClientChange={filters.setClientIds}
          onProjectChange={filters.setProjectIds}
        />
      ) : null}
      <PostStatusFilter value={filters.status} onChange={filters.setStatus} />
    </TableFilters>
  );
}
