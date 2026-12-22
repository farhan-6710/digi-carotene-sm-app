import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";
import { useMyTasksQuery } from "@/hooks/tasks/useMyTasksQuery";

/** The same List and Board as All tasks, limited to one person's tasks and subtasks. */
export function MyTasksPage() {
  const { viewAs, ...source } = useMyTasksQuery();

  return <TasksWorkspace source={source} activeTab="my" description="Your tasks and review requests." viewAs={viewAs} />;
}
