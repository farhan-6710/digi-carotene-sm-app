import { DataTableRow } from "@/components/shared/DataTableRow";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { PROJECT_POSTS_TABLE } from "@/constants/projects/projectPostsTable";
import { cn } from "@/lib/utils";
import { formatPostDateTime } from "@/utils/projects/projectPostDisplayUtils";

// One post of a project. With `to`, a click opens the post. Without onToggleSelect there is no check box,
// and without canSelect it can't be ticked
export function ProjectPostsTableRow({ post, isSelected, canSelect, onToggleSelect, to }) {
  const title = post.post_title?.trim() || "Untitled post";
  const rowClassName = cn(
    "grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5",
    onToggleSelect ? PROJECT_POSTS_TABLE.bulkGridClass : PROJECT_POSTS_TABLE.gridClass,
  );

  const cells = (
    <>
      {onToggleSelect ? (
        <RowCheckbox
          checked={isSelected}
          disabled={!canSelect}
          onCheckedChange={() => onToggleSelect(post.id)}
          ariaLabel={`Select ${title}`}
        />
      ) : null}
      <div className="font-semibold">{title}</div>
      <div>
        <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} />
      </div>
      <div className="text-muted-foreground">{formatPostDateTime(post.to_be_posted_date, post.to_be_posted_time)}</div>
      <div className="text-muted-foreground">
        {post.status === "posted" ? formatPostDateTime(post.posted_date, post.posted_time) : "—"}
      </div>
      <div className="text-muted-foreground">{(post.socials ?? []).join(", ") || "—"}</div>
    </>
  );

  if (!to) return <div className={rowClassName}>{cells}</div>;
  return (
    <DataTableRow to={to} className={rowClassName}>
      {cells}
    </DataTableRow>
  );
}
