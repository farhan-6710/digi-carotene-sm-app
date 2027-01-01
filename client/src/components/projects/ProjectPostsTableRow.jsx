import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { statusLabels } from "@/constants/posts/postChoices";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { PROJECT_POSTS_TABLE } from "@/constants/projects/projectPostsTable";
import { formatPostDateTime } from "@/utils/projects/formatPostDateTime";

// One post of a project. With `to`, a click opens the post. Without onToggleSelect there is no check box,
// and without canSelect it can't be ticked
export function ProjectPostsTableRow({ post, isSelected, canSelect, onToggleSelect, to }) {
  const title = post.post_title?.trim() || "Untitled post";
  const gridClass = onToggleSelect ? PROJECT_POSTS_TABLE.bulkGridClass : PROJECT_POSTS_TABLE.gridClass;

  return (
    <DataTableRow to={to} className={gridClass}>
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
        {post.status === "posted" ? formatPostDateTime(post.posted_date, post.posted_time) : <EmptyCell />}
      </div>
      <div className="text-muted-foreground">{(post.socials ?? []).join(", ") || <EmptyCell />}</div>
    </DataTableRow>
  );
}
