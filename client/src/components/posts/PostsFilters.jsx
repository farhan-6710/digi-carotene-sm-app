import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { PostStatusSelect } from "@/components/posts/PostStatusSelect";
import { PostsDateRangeFilter } from "@/components/posts/PostsDateRangeFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";

// The filters of the Postings Calendar. filters: from usePostsFilterParams. The date range is only for the list
export function PostsFilters({ projects, filters, listView, listRange, onListRangeChange }) {
  const activeCount =
    filters.selectedClientIds.length +
    filters.selectedProjectIds.length +
    (filters.statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0) +
    (listView && listRange ? 1 : 0);

  return (
    <TableFilters
      title="Posting filters"
      description="Filter the calendar or list by client, project, and status."
      activeCount={activeCount}
      filterCount={listView ? 4 : 3}
      className="w-full"
    >
      <ClientProjectFilters
        projects={projects}
        selectedClientIds={filters.selectedClientIds}
        selectedProjectIds={filters.selectedProjectIds}
        onClientChange={filters.setSelectedClientIds}
        onProjectChange={filters.setSelectedProjectIds}
      />
      <PostStatusSelect value={filters.statusFilter} onChange={filters.setStatusFilter} />
      {listView ? <PostsDateRangeFilter range={listRange} onChange={onListRangeChange} /> : null}
    </TableFilters>
  );
}
