import { CalendarDays } from "lucide-react";
import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { DASHBOARD_ICONS } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// The status at the end of a row. For a post it is a menu, when this person may change it
function DayRowStatus({ row, canUpdatePost }) {
  if (row.post && canUpdatePost(row.post)) return <PostStatusMenu post={row.post} />;
  if (row.post) {
    return (
      <StatusLabel label={statusLabels[row.post.status]} {...POST_STEPS[row.post.status]} className="max-sm:text-xs" />
    );
  }
  return row.status ? <span className="text-muted-foreground">{row.status}</span> : null;
}

// One thing of today: the time, what it is, and its status
function DayRow({ row, canUpdatePost }) {
  const Icon = DASHBOARD_ICONS[row.kind];

  return (
    <li className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-3 py-3">
      <p className={cn("font-semibold", row.isLate && "text-destructive")}>
        {keepTimeTogether(row.time?.trim() || "Any time")}
        {row.isLate ? <span className="block text-xs">Late</span> : null}
      </p>
      <div className="min-w-0 wrap-anywhere">
        <Link to={row.to} className="font-semibold text-pretty hover:underline">
          {row.title}
        </Link>
        <p className="mt-0.5 flex gap-1.5 text-xs text-muted-foreground">
          <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span className="line-clamp-2 min-w-0">{keepTimeTogether(row.detail)}</span>
        </p>
        <div className="mt-1.5 text-xs empty:hidden">
          <DayRowStatus row={row} canUpdatePost={canUpdatePost} />
        </div>
      </div>
    </li>
  );
}

// What happens today by time: posts, shoots, meetings and tasks
export function TodayCard({ rows, parts, canUpdatePost }) {
  return (
    <DashboardCard
      icon={CalendarDays}
      title="Today"
      count={rows.length}
      parts={parts}
      rows={rows}
      renderRow={(row) => <DayRow key={`${row.kind}-${row.id}`} row={row} canUpdatePost={canUpdatePost} />}
      emptyPicture="free-day"
      empty="Nothing more is planned for today."
    />
  );
}
