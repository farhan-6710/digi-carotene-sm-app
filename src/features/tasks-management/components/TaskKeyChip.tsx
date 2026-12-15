import { Link } from "react-router";

import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { TASKS_MANAGEMENT_PATH } from "@/features/tasks-management/constants/routes";
import type { TaskKeyInfo } from "@/features/tasks-management/types/taskKeys";

/** A task key in a comment: a link with the task's live status, or a plain link when not found. */
export function TaskKeyChip({ taskKey, info }: { taskKey: string; info?: TaskKeyInfo }) {
  const to = `${TASKS_MANAGEMENT_PATH}/${taskKey}`;
  if (!info) return <Link to={to} className="font-semibold underline">{taskKey}</Link>;
  return (
    <Link
      to={to}
      title={info.title}
      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 align-middle text-xs font-semibold text-foreground no-underline hover:bg-accent"
    >
      {taskKey}
      <TaskStatusBadge status={info.status} className="px-1.5 py-0 text-[10px]" />
    </Link>
  );
}
