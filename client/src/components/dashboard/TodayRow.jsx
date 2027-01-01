import { Link } from "react-router";

import { PostStatusMenu } from "@/components/posts/PostStatusMenu";
import { Badge } from "@/components/reui/badge";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { DASHBOARD_ICONS, DASHBOARD_TINTS } from "@/constants/dashboard/dashboard";
import { statusLabels } from "@/constants/posts/postChoices";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { cn } from "@/lib/utils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// The status below a row. For a post it is a menu, when this person may change it
function TodayRowStatus({ row, canUpdatePost }) {
  if (row.post && canUpdatePost(row.post)) return <PostStatusMenu post={row.post} />;
  if (row.post) return <StatusLabel label={statusLabels[row.post.status]} {...POST_STEPS[row.post.status]} className="text-xs" />;
  return row.status ? <StatusLabel label={row.status} /> : null;
}

// One thing of today: the time, what it is, and its status
export function TodayRow({ row, canUpdatePost }) {
  const Icon = DASHBOARD_ICONS[row.kind];

  return (
    <li className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-3 py-2.5">
      <div className="space-y-1">
        <p className="font-semibold">{keepTimeTogether(row.time?.trim() || "Any time")}</p>
        {row.isLate ? <Badge variant="destructive-light">Overdue</Badge> : null}
      </div>
      <div className="min-w-0 wrap-anywhere">
        <Link to={row.to} className="line-clamp-2 font-semibold hover:underline">
          {row.title}
        </Link>
        <p className="flex gap-1.5 text-xs text-muted-foreground">
          <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-sm", DASHBOARD_TINTS[row.kind])}>
            <Icon className="size-3.5" aria-hidden="true" />
          </span>
          <span className="line-clamp-2 min-w-0 pt-0.5">{keepTimeTogether(row.detail)}</span>
        </p>
        <div className="mt-1.5 empty:hidden">
          <TodayRowStatus row={row} canUpdatePost={canUpdatePost} />
        </div>
      </div>
    </li>
  );
}
