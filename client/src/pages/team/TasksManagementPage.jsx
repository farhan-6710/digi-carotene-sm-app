import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";

// All tasks the member works with, across projects
export function TasksManagementPage() {
  const tasksQuery = useAllTasks();

  return (
    <TasksWorkspace tasksQuery={tasksQuery} activeTab="all" description="Every task you can see, across projects." />
  );
}
