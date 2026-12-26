import { FolderKanban } from "lucide-react";
import { Link } from "react-router";

import { ClientNameLink } from "@/components/clients/ClientNameLink";
import { ProjectActions } from "@/components/projects/ProjectActions";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ProjectNextStep } from "@/components/projects/ProjectNextStep";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordNumbers } from "@/components/shared/RecordNumbers";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { Button } from "@/components/ui/button";
import { TASK_DRAWER_PARAM } from "@/constants/tasks/taskDrawer";
import { usePermission } from "@/hooks/shared/usePermission";
import { buildTaskNumbers } from "@/utils/projects/projectNumbers";
import { getProjectStatus } from "@/utils/projects/projectStatus";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { filterProjectTasks } from "@/utils/tasks/taskListUtils";

// The top card of a development or other project: whose it is, when it is due, how many tasks are open, and the task
// that is due first. tasks: from useAllTasks, undefined when they did not load.
// Without access to the tasks only the facts are left
export function ProjectTasksHero({ project, projectKind, tasks, back, onEdit, onDelete }) {
  const { can } = usePermission();
  const canReadTasks = can("tasks.read");
  const filters = { projectKind, projectId: project.id, statusFilter: "all", searchQuery: "", sort: "eta_asc" };
  const projectTasks = tasks && filterProjectTasks(tasks, filters);
  const nextTask = projectTasks?.find((task) => task.status !== "done" && task.status !== "cancelled");
  const isLate = project.eta_date && project.eta_date < serializeUrlDate(new Date());
  const noTaskText = isLate
    ? "The project is late, but no task is open. Add the next task, or close the project."
    : "No task is open. Add one when there is more to do.";
  const hasNextStep = projectTasks && getProjectStatus(project) === "active";

  return (
    <RecordHero
      back={back}
      picture={<RecordPicture icon={FolderKanban} />}
      eyebrow={<ClientNameLink clientId={project.client_id} name={project.clients?.client_name} />}
      title={project.project_name}
      facts={<ProjectFacts project={project} hasDueDate={!canReadTasks} />}
      actions={
        <ProjectActions
          onEdit={can("projects.update", project) ? onEdit : undefined}
          onDelete={can("projects.delete", project) ? onDelete : undefined}
        />
      }
      nextStep={
        hasNextStep ? (
          <ProjectNextStep
            title={nextTask ? "Due first" : "Next step"}
            button={
              nextTask ? (
                <Button variant="accent" asChild>
                  <Link to={`?${TASK_DRAWER_PARAM}=${nextTask.key}`}>Open task</Link>
                </Button>
              ) : null
            }
          >
            {nextTask ? (
              <>
                {nextTask.title} <TaskDueText task={nextTask} className="ml-1" />
              </>
            ) : (
              noTaskText
            )}
          </ProjectNextStep>
        ) : null
      }
    >
      {canReadTasks ? <RecordNumbers numbers={buildTaskNumbers(project, projectTasks, new Date())} /> : null}
    </RecordHero>
  );
}
