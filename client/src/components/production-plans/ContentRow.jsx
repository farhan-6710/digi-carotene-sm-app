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
  ]
    .filter(Boolean)
    .join(" · ");
}

// One content in the list of a plan: what it is, what is still missing and the one action for the person looking.
// A click opens all its details. Without onToggleSelect there is no check box
export function ContentRow({ content, plan, number, access, onOpen, isSelected, onToggleSelect }) {
  const isOpen = isOpenContent(content);
  const isRejectedNow = !access.isClient && isOpen && isRejected(content);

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
      <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center sm:justify-between">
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
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <StatusLabel {...getContentStatus(content, access)} className={cn(isRejectedNow && "text-destructive")} />
            {isOpen && !content.script ? <span className="text-muted-foreground">No script yet</span> : null}
          </p>
        </div>
        <div className="relative z-10 flex w-fit shrink-0 empty:hidden">
          <ContentApprovalButtons content={content} access={access} size="sm" />
          {isOpen ? <ContentShootButton content={content} access={access} /> : null}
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
