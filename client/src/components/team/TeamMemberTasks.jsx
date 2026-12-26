import { Link } from "react-router";

import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { SectionCard } from "@/components/shared/SectionCard";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskStatusLabel } from "@/components/tasks/TaskStatusLabel";
import { getTaskPath } from "@/utils/dashboard/waitingTasks";
import { buildMemberTasksPath, getOpenTasks } from "@/utils/team/teamMemberWorkload";

const PAGE_SIZE = 5;

// The open tasks of a team member, the first due on top. Without any it is not shown.
// tasksQuery: their tasks, also those that are done
export function TeamMemberTasks({ memberId, tasksQuery }) {
  const tasks = getOpenTasks(tasksQuery.data ?? []);
  if (!tasksQuery.isError && tasks.length === 0) return null;

  return (
    <FadeIn>
      <SectionCard
        title="Open tasks"
        count={tasks.length > 0 ? tasks.length : null}
        aside={
          <DashboardCardLink to={buildMemberTasksPath(memberId)}>All tasks</DashboardCardLink>
        }
      >
        {tasksQuery.isError ? (
          <ErrorBanner message={tasksQuery.error.message} onRetry={() => void tasksQuery.refetch()} />
        ) : null}
        <PagedList
          rows={tasks}
          pageSize={PAGE_SIZE}
          renderRow={(task) => (
            <li key={task.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 py-3">
              <div className="min-w-0 flex-1 basis-56">
                <Link to={getTaskPath(task)} className="font-medium wrap-anywhere hover:text-primary hover:underline">
                  {task.title}
                </Link>
                <p className="text-xs wrap-anywhere text-muted-foreground">{task.projects?.project_name ?? "No project"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <TaskDueText task={task} />
                <TaskStatusLabel task={task} />
              </div>
            </li>
          )}
        />
      </SectionCard>
    </FadeIn>
  );
}
