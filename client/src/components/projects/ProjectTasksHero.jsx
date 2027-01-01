import { FolderKanban } from "lucide-react";
import { Link } from "react-router";

import { ClientNameLink } from "@/components/clients/ClientNameLink";
import { ProjectActions } from "@/components/projects/ProjectActions";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { DetailHero } from "@/components/shared/DetailHero";
import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { DetailNumbers } from "@/components/shared/DetailNumbers";
import { DetailPicture } from "@/components/shared/DetailPicture";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { Button } from "@/components/ui/button";
import { TASK_DRAWER_PARAM } from "@/constants/tasks/taskDrawer";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { isOwnProject } from "@/utils/projects/isOwnProject";
import { buildTaskNumbers } from "@/utils/projects/projectNumbers";
import { getProjectStatus } from "@/utils/projects/projectStatus";
import { toIsoDay } from "@/utils/shared/isoDay";
import { filterProjectTasks } from "@/utils/tasks/taskLists";

// The top card of a development or other project: whose it is, when it is due, how many tasks are open, and the task
// that is due first. tasks: from useProjectTasks, undefined when they did not load.
// Without access to the tasks only the facts are left
export function ProjectTasksHero({ project, tasks, back, onEdit, onDelete }) {
  const { teamMemberId } = useAuth();
  const { can, getScope } = usePermission();
  const canChange = getScope("projects.read") === "all" || isOwnProject(project, teamMemberId);
  const canReadTasks = can("tasks.read");
  const filters = { statusFilter: "all", searchQuery: "", sort: "eta_asc" };
  const projectTasks = tasks && filterProjectTasks(tasks, filters);
  const nextTask = projectTasks?.find((task) => task.status !== "done" && task.status !== "cancelled");
  const isLate = project.eta_date && project.eta_date < toIsoDay(new Date());
  const noTaskText = isLate
    ? "The project is late, but no task is open. Add the next task, or close the project."
    : "No task is open. Add one when there is more to do.";
  const hasNextStep = projectTasks && getProjectStatus(project) === "active";

  return (
    <DetailHero
      back={back}
      picture={<DetailPicture icon={FolderKanban} />}
      eyebrow={<ClientNameLink clientId={project.client_id} name={project.clients?.client_name} />}
      title={project.project_name}
      facts={<ProjectFacts project={project} hasDueDate={!canReadTasks} />}
      actions={
        <ProjectActions
          onEdit={canChange && can("projects.update", project) ? onEdit : undefined}
          onDelete={canChange && can("projects.delete", project) ? onDelete : undefined}
        />
      }
      nextStep={
        hasNextStep ? (
          <DetailNextStep
            title={nextTask ? "Due first" : "Next step"}
            button={
              nextTask ? (
                <Button variant="primary" asChild>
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
          </DetailNextStep>
        ) : null
      }
    >
      {canReadTasks ? <DetailNumbers numbers={buildTaskNumbers(project, projectTasks, new Date())} /> : null}
    </DetailHero>
  );
}
