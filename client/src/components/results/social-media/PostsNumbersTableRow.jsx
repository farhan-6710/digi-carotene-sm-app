import { format } from "date-fns";
import { useLocation } from "react-router";

import { PostPicture } from "@/components/results/social-media/PostPicture";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { cn } from "@/lib/utils";

// One post with its numbers. order: the number that sorts the table stands out.
// A click on an Instagram post opens it. Facebook gives us no pictures and no page of a post
export function PostsNumbersTableRow({ post, numbers, order, gridClass, isFacebook }) {
  const { buildPostDetailPath } = useResultsPaths();
  const { search } = useLocation();
  const rowClass = cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass);

  const cells = (
    <>
      <div className="max-md:basis-full!">
        <div className="flex items-center gap-3">
          {isFacebook ? null : <PostPicture src={post.postThumbnail} className="size-11" />}
          <div className="min-w-0">
            <p className="line-clamp-2 font-semibold wrap-anywhere">{post.caption}</p>
            <p className="mt-0.5 text-xs font-normal text-muted-foreground">
              {isFacebook ? null : `${post.mediaType} · `}
              {format(new Date(post.postedAt), "MMM d, yyyy")}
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

  if (isFacebook) return <div className={rowClass}>{cells}</div>;
  return (
    <DataTableRow to={`${buildPostDetailPath(post.id)}${search}`} className={rowClass}>
      {cells}
    </DataTableRow>
  );
}
