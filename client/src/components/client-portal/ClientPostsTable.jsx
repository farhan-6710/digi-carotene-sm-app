import { useState } from "react";

import { ClientPostsTableRow } from "@/components/client-portal/ClientPostsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { CLIENT_POST_STATUS_LABELS } from "@/constants/client-portal/clientStatusWords";
import { CLIENT_POSTS_TABLE } from "@/constants/client-portal/clientTables";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const ALL = "all";
const STATUS_OPTIONS = [
  { value: ALL, label: "All" },
  ...Object.entries(CLIENT_POST_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

// Posts of the client, view only, with a search and a status filter.
// hasStatusFilter: not when all posts have the same status. choice: which posts these are. Another choice starts unfiltered
export function ClientPostsTable({ posts, isLoading, emptyMessage, hasStatusFilter = true, choice }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState(ALL);
  const [lastChoice, setLastChoice] = useState(choice);
  if (choice !== lastChoice) {
    setLastChoice(choice);
    setSearchQuery("");
    setStatus(ALL);
  }

  const shown = posts.filter(
    (post) =>
      (status === ALL || post.status === status) &&
      matchesTableSearch(searchQuery, [post.post_title, post.project_name, (post.socials ?? []).join(" ")]),
  );
  const isFiltered = searchQuery.trim() !== "" || status !== ALL;

  return (
    <DataTable
      title="Posts"
      count={isLoading ? undefined : shown.length}
      gridClass={CLIENT_POSTS_TABLE.gridClass}
      columns={CLIENT_POSTS_TABLE.columns}
      emptyPicture={isFiltered ? "nothing-found" : "no-posts"}
      emptyMessage={isFiltered ? "No posts match these filters." : emptyMessage}
      isLoading={isLoading}
      isEmpty={shown.length === 0}
      toolbar={
        <TableFilters
          activeCount={status === ALL ? 0 : 1}
          onClear={() => setStatus(ALL)}
          search={
            <TableSearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search posts" disabled={isLoading} />
          }
        >
          {hasStatusFilter ? (
            <FilterSelect
              label="Status"
              value={status}
              options={STATUS_OPTIONS}
              onChange={setStatus}
              disabled={isLoading}
              defaultValue={ALL}
            />
          ) : null}
        </TableFilters>
      }
    >
      {shown.map((post) => (
        <ClientPostsTableRow key={post.id} post={post} />
      ))}
    </DataTable>
  );
}
