import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";
import { useTasksQuery } from "@/hooks/tasks/useTasksQuery";

export function TasksManagementPage() {
  const source = useTasksQuery();

  return <TasksWorkspace source={source} activeTab="all" description="Every task you can see, across projects." />;
}
