import { StatsCards } from "@/components/shared/StatsCards";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";
import { buildTaskCards } from "@/utils/projects/projectNumbers";
import { taskMatchesProject } from "@/utils/tasks/taskListUtils";

// The open, late and done tasks of a development or other project. The task list below shows the error when they do not load
export function ProjectTaskNumbers({ projectId, projectKind }) {
  const tasks = useAllTasks();
  const projectTasks = tasks.data?.filter((task) => taskMatchesProject(task, projectKind, projectId));

  return <StatsCards cards={buildTaskCards(projectTasks, new Date())} isLoading={tasks.isPending} />;
}
