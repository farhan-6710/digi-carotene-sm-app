import { Link } from "react-router";

import type { ContentPostCaptionCellProps } from "@/features/growth-and-analytics/types/components";

/** Thumbnail and caption; the caption links to the post detail when `href` is set. */
export function ContentPostCaptionCell({ row, href }: ContentPostCaptionCellProps) {
  return (
    <div className="min-w-0 text-sm font-medium text-foreground">
      <div className="flex items-center gap-3">
        {row.postThumbnail ? (
          <img
            src={row.postThumbnail}
            alt=""
            className="size-10 shrink-0 rounded-md bg-muted object-cover"
          />
        ) : (
          <div
            className="size-10 shrink-0 rounded-md bg-muted"
            aria-hidden
          />
        )}
        <div className="min-w-0">
          {href ? (
            <Link
              to={href}
              className="line-clamp-1 text-primary hover:underline"
            >
              {row.caption}
            </Link>
          ) : (
            <span className="line-clamp-1">{row.caption}</span>
          )}
          <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">
            {row.mediaType}
          </p>
        </div>
      </div>
    </div>
  );
}
