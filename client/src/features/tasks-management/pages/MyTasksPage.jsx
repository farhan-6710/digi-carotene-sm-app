import { TasksWorkspace } from "@/features/tasks-management/components/TasksWorkspace";
import { useMyTasksQuery } from "@/features/tasks-management/hooks/useMyTasksQuery";

/** The same List and Board as All tasks, limited to one person's tasks and subtasks. */
export function MyTasksPage() {
  const { viewAs, ...source } = useMyTasksQuery();

  return <TasksWorkspace source={source} activeTab="my" description="Your tasks and review requests." viewAs={viewAs} />;
}
