import { TasksWorkspace } from "@/features/tasks-management/components/TasksWorkspace";
import { useTasksQuery } from "@/features/tasks-management/hooks/useTasksQuery";

export function TasksManagementPage() {
  const source = useTasksQuery();

  return <TasksWorkspace source={source} activeTab="all" description="Every task you can see, across projects." />;
}
