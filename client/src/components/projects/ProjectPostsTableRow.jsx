import { Pencil, ChevronRight } from "lucide-react";

import { PROJECT_POSTS_TABLE } from "@/constants/projects/projectPostsTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import {
  formatPostedOnLabel,
  formatToBePostedOnLabel,
} from "@/utils/projects/projectPostDisplayUtils";
import {
  statusBadgeStyles,
  statusLabels,
} from "@/constants/posts/postsManagement";
import { cn } from "@/lib/utils";

// One post on a project page. With a postPath, a click opens the post
export function ProjectPostsTableRow({
  post,
  canDelete = false,
  selected = false,
  onToggleSelect,
  postPath,
  onEditPost,
}) {
  const toBePostedLabel = formatToBePostedOnLabel(
    post.to_be_posted_date,
    post.to_be_posted_time,
  );
  const postedLabel =
    post.status === "posted"
      ? formatPostedOnLabel(post.posted_date, post.posted_time)
      : "—";

  const rowClassName = cn(
    "grid gap-2 px-4 py-3 sm:px-5 sm:items-center sm:gap-4",
    canDelete ? PROJECT_POSTS_TABLE.bulkGridClass : PROJECT_POSTS_TABLE.gridClass,
  );

  const cells = (
    <>
      {canDelete && onToggleSelect ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(post.id)}
          ariaLabel={`Select ${post.post_title?.trim() || "post"}`}
        />
      ) : null}
      <div>
        <p className="text-sm font-medium text-foreground">
          {post.post_title?.trim() || "Untitled post"}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">{toBePostedLabel}</p>
      <p className="text-sm text-muted-foreground">{postedLabel}</p>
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
      <div className="flex items-center justify-end gap-1">
        {onEditPost ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onEditPost(post);
            }}
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <Pencil className="size-3.5" />
            <span className="sr-only">Edit post</span>
          </button>
        ) : null}
        {postPath ? (
          <>
            <ChevronRight
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="sr-only">View post details</span>
          </>
        ) : null}
      </div>
    </>
  );

  // Not a <button>: the row holds a checkbox and an edit button, and a button inside a button is not valid HTML
  if (postPath) {
    return (
      <DataTableRow to={postPath} className={rowClassName}>
        {cells}
      </DataTableRow>
    );
  }

  return <div className={rowClassName}>{cells}</div>;
}
