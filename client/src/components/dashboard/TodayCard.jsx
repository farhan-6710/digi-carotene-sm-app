import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { TodoList } from "@/components/todos/TodoList";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { DASHBOARD_ICONS, DASHBOARD_PAGE_SIZE } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";

// The status at the end of a row. For a post it is a menu, when this role may change it
function DayRowStatus({ row, canUpdatePosts }) {
  if (row.post && canUpdatePosts) return <PostStatusMenu post={row.post} />;
  if (row.post) return <StatusLabel label={statusLabels[row.post.status]} {...POST_STEPS[row.post.status]} />;
  return row.status ? <span className="text-muted-foreground">{row.status}</span> : null;
}

// One thing of today: the time, what it is, and its status
function DayRow({ row, canUpdatePosts }) {
  const Icon = DASHBOARD_ICONS[row.kind];

  return (
    <li className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-3 px-4 py-3 sm:px-5">
      <p className={cn("font-semibold", row.isLate && "text-destructive")}>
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
        <div className="mt-1.5 text-xs empty:hidden">
          <DayRowStatus row={row} canUpdatePosts={canUpdatePosts} />
        </div>
      </div>
    </li>
  );
}

// What happens today by time: posts, shoots, meetings and tasks. The to-dos stand below
export function TodayCard({ rows, parts, canUpdatePosts }) {
  return (
    <DashboardCard
      title="Today"
      parts={parts}
      rows={rows}
      pageSize={DASHBOARD_PAGE_SIZE}
      renderRow={(row) => <DayRow key={`${row.kind}-${row.id}`} row={row} canUpdatePosts={canUpdatePosts} />}
      empty={<p className="px-4 py-6 text-muted-foreground sm:px-5">Nothing more is planned for today.</p>}
    >
      <TodoList isOnDashboard />
    </DashboardCard>
  );
}
