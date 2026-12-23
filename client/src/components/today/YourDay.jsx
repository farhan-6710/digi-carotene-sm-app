import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { PostStatusMenu } from "@/components/today/PostStatusMenu";
import { TodayCard } from "@/components/today/TodayCard";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { TODAY_ICONS, YOUR_DAY_LIMIT } from "@/constants/today/today";
import { cn } from "@/lib/utils";

// The status at the end of a row. For a post it is a menu, when this role may change it
function DayRowStatus({ row, canUpdatePosts }) {
  if (row.post && canUpdatePosts) return <PostStatusMenu post={row.post} />;
  if (row.post) return <StatusLabel label={statusLabels[row.post.status]} {...POST_STEPS[row.post.status]} />;
  return row.status ? <span className="text-muted-foreground">{row.status}</span> : null;
}

// One thing of today: the time, what it is, and its status
function DayRow({ row, canUpdatePosts }) {
  const Icon = TODAY_ICONS[row.kind];

  return (
    <li className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[4.75rem_minmax(0,1fr)_auto] sm:px-5">
      <p className={cn("self-start font-semibold", row.isLate && "text-destructive")}>
        {row.time?.trim() || "Any time"}
        {row.isLate ? <span className="block text-xs">Late</span> : null}
      </p>
      <div className="min-w-0">
        <Link to={row.to} className="font-semibold text-pretty hover:underline">
          {row.title}
        </Link>
        <p className="mt-0.5 flex gap-1.5 text-xs text-muted-foreground">
          <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span className="line-clamp-2 min-w-0">{row.detail}</span>
        </p>
      </div>
      <div className="col-start-2 sm:col-start-3">
        <DayRowStatus row={row} canUpdatePosts={canUpdatePosts} />
      </div>
    </li>
  );
}

// What happens today by time: posts, shoots, meetings and tasks
export function YourDay({ rows, parts, canUpdatePosts }) {
  return (
    <TodayCard
      title="Your day"
      parts={parts}
      rows={rows}
      limit={YOUR_DAY_LIMIT}
      renderRow={(row) => <DayRow key={`${row.kind}-${row.id}`} row={row} canUpdatePosts={canUpdatePosts} />}
      empty={<p className="px-4 py-6 text-muted-foreground sm:px-5">Nothing more is planned for today.</p>}
    />
  );
}
