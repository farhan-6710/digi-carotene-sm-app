import { useState } from "react";

import { PostsNumbersTableRow } from "@/components/results/social-media/PostsNumbersTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { FORMAT_FILTER_OPTIONS } from "@/constants/results/social-media/postsList";
import { useClearUrlParams } from "@/hooks/shared/useClearUrlParams";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { filterPosts, sortPosts } from "@/utils/results/social-media/postsList";

// The posts of the period, one row each with its numbers. numbers: the columns, see postsList.
// Facebook gives us no formats
export function PostsNumbersTable({ posts, numbers, gridClass, isFacebook = false }) {
  const [search, setSearch] = useState("");
  const [order, setOrder] = useUrlParam("sort", "newest", ["newest", ...numbers.map((number) => number.id)]);
  const [format, setFormat] = useUrlParam("format", "all", FORMAT_FILTER_OPTIONS.map((option) => option.value));
  const clearFilters = useClearUrlParams(["sort", "format"]);

  const chosenFormat = isFacebook ? "all" : format;
  const shown = sortPosts(filterPosts(posts, { search, format: chosenFormat }), order);
  const hasPosts = posts.length > 0;
  const orders = [
    { value: "newest", label: "Newest first" },
    ...numbers.map(({ id, label }) => ({ value: id, label: `Most ${label.toLowerCase()}` })),
  ];

  return (
    <DataTable
      title="Posts"
      count={shown.length}
      gridClass={gridClass}
      columns={[{ label: "Post" }, ...numbers.map(({ label }) => ({ label, align: "right" }))]}
      isEmpty={shown.length === 0}
      emptyPicture={hasPosts ? "nothing-found" : "no-posts"}
      emptyMessage={
        hasPosts
          ? "No posts match. Change the search or the filters."
          : "No posts in this period. Choose another period."
      }
      toolbar={
        <TableFilters
          search={<TableSearchInput value={search} onChange={setSearch} placeholder="Search captions" />}
          activeCount={[order !== "newest", chosenFormat !== "all"].filter(Boolean).length}
          onClear={clearFilters}
        >
          <FilterSelect label="Sort by" value={order} options={orders} onChange={setOrder} defaultValue="newest" />
          {isFacebook ? null : (
            <FilterSelect
              label="Format"
              value={format}
              options={FORMAT_FILTER_OPTIONS}
              onChange={setFormat}
              defaultValue="all"
            />
          )}
        </TableFilters>
      }
    >
      {shown.map((post) => (
        <PostsNumbersTableRow
          key={post.id}
          post={post}
          numbers={numbers}
          order={order}
          gridClass={gridClass}
          isFacebook={isFacebook}
        />
      ))}
    </DataTable>
  );
}
