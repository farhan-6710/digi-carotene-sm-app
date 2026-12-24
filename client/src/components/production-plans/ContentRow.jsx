import { Link } from "react-router";

import { ContentApprovalButtons } from "@/components/production-plans/ContentApprovalButtons";
import { ContentShootButton } from "@/components/production-plans/ContentShootButton";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DEFAULT_POST_TYPE, postTypeLabels } from "@/constants/posts/postsManagement";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";
import { getContentStatus, isOpenContent, isRejected } from "@/utils/production-plans/contentStatus";
import { formatShootDay } from "@/utils/production-plans/shootDay";

// "Reel · Education · Sat, Dec 26". The day only when it is not the one of the plan
function getSummary(content, plan) {
  const isOtherDay = content.shoot_date && content.shoot_date !== plan.shoot_date;
  return [
    postTypeLabels[content.post_type || DEFAULT_POST_TYPE],
    content.content_pillar,
    isOtherDay && formatShootDay(content.shoot_date),
    !content.script && isOpenContent(content) && "No script yet",
  ]
    .filter(Boolean)
    .join(" · ");
}

// One content in the list of a plan: what it is, whose turn it is and the next step. A click opens all its details.
// Without onToggleSelect there is no check box
export function ContentRow({ content, plan, number, access, onOpen, isSelected, onToggleSelect }) {
  const isRejectedNow = !access.isClient && isOpenContent(content) && isRejected(content);

  return (
    <li className="relative flex gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:px-5">
      {onToggleSelect ? (
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelect}
          aria-label={`Select ${content.item_name}`}
          className="relative z-10 mt-0.5"
        />
      ) : (
        <span className="w-5 shrink-0 text-muted-foreground tabular-nums">{number}</span>
      )}
      <div className="grid min-w-0 flex-1 items-center gap-x-6 gap-y-2.5 lg:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1fr)_15rem_13.5rem]">
        <div className="min-w-0">
          {/* The button covers the whole row. What can be clicked by itself stands above it */}
          <button
            type="button"
            onClick={onOpen}
            className="cursor-pointer text-left font-semibold wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-primary focus-visible:after:ring-inset"
          >
            {content.item_name}
          </button>
          <p className="mt-0.5 text-xs text-muted-foreground">{getSummary(content, plan)}</p>
          {content.context_description ? (
            <p className="mt-1.5 line-clamp-2 text-muted-foreground wrap-anywhere">{content.context_description}</p>
          ) : null}
        </div>
        <StatusLabel
          {...getContentStatus(content, access)}
          className={cn("lg:col-start-1 xl:col-start-2", isRejectedNow && "text-destructive")}
        />
        <div className="relative z-10 flex w-fit empty:hidden lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-self-end xl:col-start-3 xl:row-span-1">
          <ContentApprovalButtons content={content} access={access} size="sm" />
          {isOpenContent(content) ? <ContentShootButton content={content} access={access} /> : null}
          {access.isTeam && content.moved_to_post_id ? (
            <Button asChild variant="outline" size="sm">
              <Link to={buildPostDetailPath(content.moved_to_post_id)}>Open post</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  );
}
