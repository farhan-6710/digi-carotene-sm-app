import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { getPostPlace, getPostTitle } from "@/utils/posts/postNames";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// One post of PostsTable. A click opens the post. Without onToggleSelect there is no check box, and without
// canSelect it can't be ticked
export function PostsTableRow({ post, gridClass, isOneDay, canUpdate, isSelected, canSelect, onToggleSelect }) {
  const title = getPostTitle(post);
  const lateNote = getLateNote(post);

  return (
    <DataTableRow
      to={buildPostDetailPath(post.id)}
      className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass)}
    >
      {onToggleSelect ? (
        <RowCheckbox
          checked={isSelected}
          disabled={!canSelect}
          onCheckedChange={() => onToggleSelect(post.id)}
          ariaLabel={`Select ${title}`}
        />
      ) : null}
      <div className="font-semibold">
        <p className="wrap-anywhere">{title}</p>
        <p className="mt-0.5 text-xs font-normal wrap-anywhere text-muted-foreground">
          {[getPostPlace(post), (post.socials ?? []).join(", ")].filter(Boolean).join(" · ")}
        </p>
      </div>
      {/* On a phone the day and the status have a row each, so neither breaks in the middle */}
      <div className="text-muted-foreground max-sm:flex max-sm:basis-full! max-sm:items-baseline max-sm:gap-x-3">
        <p>{isOneDay ? post.to_be_posted_time : toDayAndTimeText(post.to_be_posted_date, post.to_be_posted_time)}</p>
        {lateNote ? <p className="mt-0.5 text-xs text-destructive">{lateNote}</p> : null}
        {wasPostedLate(post) ? <p className="mt-0.5 text-xs">Posted late</p> : null}
      </div>
      <div className="max-sm:basis-full!">
        {canUpdate ? (
          // In a narrow column a long status takes two lines, so the button stays inside it
          <span className="[&_button]:max-w-full [&_button]:whitespace-normal" onClick={stopRowClick} onKeyDown={stopRowClick}>
            <PostStatusMenu post={post} />
          </span>
        ) : (
          <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} />
        )}
      </div>
    </DataTableRow>
  );
}
