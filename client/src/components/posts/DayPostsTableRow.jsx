import { ChevronRight } from "lucide-react";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { DAY_POSTS_TABLE } from "@/constants/posts/dayPostsTable";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { statusLabels } from "@/constants/posts/postsManagement";
import { cn } from "@/lib/utils";

// One post of the day. A click opens the post
export function DayPostsTableRow({ post, canDelete, selected, onToggleSelect }) {
  const projectName = post.project_name?.trim() || "Unknown project";
  const projectLabel = post.client_name?.trim() ? `${projectName} (${post.client_name.trim()})` : projectName;

  return (
    <DataTableRow
      to={buildPostDetailPath(post.id)}
      className={cn(
        "grid w-full gap-2 px-4 py-3 sm:px-5 sm:items-center sm:gap-4",
        canDelete ? DAY_POSTS_TABLE.bulkGridClass : DAY_POSTS_TABLE.gridClass,
      )}
    >
      {canDelete ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(post.id)}
          ariaLabel={`Select ${post.post_title?.trim() || "post"}`}
        />
      ) : null}
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{projectLabel}</p>
      </div>
      <p className="truncate text-sm text-muted-foreground">{post.post_title?.trim() || "Untitled post"}</p>
      <p className="text-sm text-muted-foreground">{post.to_be_posted_time}</p>
      <p className="text-xs text-muted-foreground">{(post.socials ?? []).join(", ") || "—"}</p>
      <div>
        <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} />
      </div>
      <div className="flex justify-end">
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">View post details</span>
      </div>
    </DataTableRow>
  );
}
