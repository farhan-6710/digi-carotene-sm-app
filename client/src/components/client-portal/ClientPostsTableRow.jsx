import { format, parseISO } from "date-fns";

import { CLIENT_POSTS_TABLE } from "@/constants/client-portal/postsTable";
import {
  statusBadgeStyles,
  statusLabels,
} from "@/constants/posts/postsManagement";
import { cn } from "@/lib/utils";

function formatToBePostedOn(post) {
  const dateLabel = format(parseISO(post.to_be_posted_date), "MMM d, yyyy");
  if (!post.to_be_posted_time) {
    return dateLabel;
  }
  return `${dateLabel} · ${post.to_be_posted_time}`;
}

// One post of the client
export function ClientPostsTableRow({ post }) {
  return (
    <div
      className={cn(
        "grid gap-2 px-4 py-3 sm:px-5 sm:items-center sm:gap-4",
        CLIENT_POSTS_TABLE.gridClass,
      )}
    >
      <div>
        <p className="text-sm font-medium text-foreground">
          {post.post_title?.trim() || "Untitled post"}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        {post.project_name ?? "—"}
      </p>
      <p className="text-sm text-muted-foreground">
        {formatToBePostedOn(post)}
      </p>
      <p className="text-xs text-muted-foreground">
        {(post.socials ?? []).join(", ") || "—"}
      </p>
      <span
        className={[
          "inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold",
          statusBadgeStyles[post.status],
        ].join(" ")}
      >
        {statusLabels[post.status]}
      </span>
    </div>
  );
}
