import { ClientProjectFilters } from "@/components/posts/ClientProjectFilters";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TableFilters } from "@/components/shared/TableFilters";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";

const ALL_DATES = { mode: "all" };

// The filters of the Postings Calendar. filters: from usePostsFilterParams. The dates are only for the list
export function PostsFilters({ projects, filters, listView, listRange, onListRangeChange }) {
  const activeCount =
    filters.selectedClientIds.length +
    filters.selectedProjectIds.length +
    (filters.statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0) +
    (listView && listRange ? 1 : 0);

  return (
    <TableFilters activeCount={activeCount}>
      <ClientProjectFilters
        projects={projects}
        selectedClientIds={filters.selectedClientIds}
        selectedProjectIds={filters.selectedProjectIds}
        onClientChange={filters.setSelectedClientIds}
        onProjectChange={filters.setSelectedProjectIds}
      />
      <PostStatusFilter value={filters.statusFilter} onChange={filters.setStatusFilter} />
      {listView ? (
        <PeriodPicker
          label="Dates"
          value={listRange ? { mode: "range", ...listRange } : ALL_DATES}
          onChange={(period) => onListRangeChange(period.mode === "all" ? null : period)}
          presets={[{ value: ALL_DATES, label: "All dates" }]}
          hasMonths={false}
        />
      ) : null}
    </TableFilters>
  );
}
