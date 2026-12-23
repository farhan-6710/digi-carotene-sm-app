import { useState } from "react";
import { format as formatDate } from "date-fns";
import { useLocation } from "react-router";

import { PostPicture } from "@/components/growth/social-media/PostPicture";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { FORMAT_FILTER_OPTIONS } from "@/constants/growth/social-media/postsList";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { filterPosts, sortPosts } from "@/utils/growth/social-media/postsList";
import { cn } from "@/lib/utils";

// The posts of the period, one row each with its numbers. numbers: the columns, see postsList.
// A click on an Instagram post opens it. Facebook gives us no pictures, no formats and no page of a post
export function PostsNumbersTable({ posts, numbers, gridClass, isFacebook = false }) {
  const { buildPostDetailPath } = useGrowthPaths();
  const { search: addressSearch } = useLocation();
  const [search, setSearch] = useState("");
  const [order, setOrder] = useUrlParam("sort", "newest", ["newest", ...numbers.map((number) => number.id)]);
  const [format, setFormat] = useUrlParam("format", "all", FORMAT_FILTER_OPTIONS.map((option) => option.value));

  const chosenFormat = isFacebook ? "all" : format;
  const shown = sortPosts(filterPosts(posts, { search, format: chosenFormat }), order);
  const isFiltered = posts.length > 0;
  const orders = [
    { value: "newest", label: "Newest first" },
    ...numbers.map(({ id, label }) => ({ value: id, label: `Most ${label.toLowerCase()}` })),
  ];
  const rowClass = cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass);

  return (
    <DataTable
      title="Posts"
      count={shown.length}
      gridClass={gridClass}
      columns={[{ label: "Post" }, ...numbers.map(({ label }) => ({ label, align: "right" }))]}
      isEmpty={shown.length === 0}
      emptyPicture={isFiltered ? "nothing-found" : "no-posts"}
      emptyMessage={
        isFiltered
          ? "No posts match. Change the search or the filters."
          : "No posts in this period. Choose another period."
      }
      actions={
        <TableFilters
          search={<TableSearchInput value={search} onChange={setSearch} placeholder="Search captions" />}
          activeCount={[order !== "newest", chosenFormat !== "all"].filter(Boolean).length}
        >
          <FilterSelect label="Order" value={order} options={orders} onChange={setOrder} isActive={order !== "newest"} />
          {isFacebook ? null : (
            <FilterSelect
              label="Format"
              value={format}
              options={FORMAT_FILTER_OPTIONS}
              onChange={setFormat}
              isActive={format !== "all"}
            />
          )}
        </TableFilters>
      }
    >
      {shown.map((post) => {
        const cells = (
          <>
            <div className="max-md:basis-full!">
              <div className="flex items-center gap-3">
                {isFacebook ? null : <PostPicture src={post.postThumbnail} className="size-11" />}
                <div className="min-w-0">
                  <p className="line-clamp-2 font-semibold wrap-anywhere">{post.caption}</p>
                  <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                    {isFacebook ? null : `${post.mediaType} · `}
                    {formatDate(new Date(post.postedAt), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
            </div>
            {/* On a phone three of the six numbers of Instagram stand next to each other */}
            {numbers.map((number) => (
              <div
                key={number.id}
                className={cn(
                  "text-right tabular-nums",
                  !isFacebook && "max-md:basis-[calc((100%-32px)/3)]!",
                  number.id === order && "font-semibold",
                )}
              >
                {number.format(post)}
              </div>
            ))}
          </>
        );

        return isFacebook ? (
          <div key={post.id} className={rowClass}>
            {cells}
          </div>
        ) : (
          <DataTableRow key={post.id} to={`${buildPostDetailPath(post.id)}${addressSearch}`} className={rowClass}>
            {cells}
          </DataTableRow>
        );
      })}
    </DataTable>
  );
}
