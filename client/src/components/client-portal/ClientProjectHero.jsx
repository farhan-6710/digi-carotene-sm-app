import { FolderKanban } from "lucide-react";
import { Link } from "react-router";

import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ProjectNextStep } from "@/components/projects/ProjectNextStep";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordNumbers } from "@/components/shared/RecordNumbers";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { Button } from "@/components/ui/button";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { isWaitingForClient } from "@/utils/client-portal/clientTasks";

// The top card of a project for the client: how it goes, and what waits for them.
// tasks: the tasks of this project. nextStep: the last row when no task waits for the client, such as the next post
export function ClientProjectHero({ project, eyebrow, back, actions, hasDueDate, numbers, tasks, nextStep }) {
  const waiting = tasks.filter(isWaitingForClient);
  const [firstTask] = waiting;

  return (
    <RecordHero
      back={back}
      picture={<RecordPicture icon={FolderKanban} />}
      eyebrow={eyebrow}
      title={project.project_name}
      facts={<ProjectFacts project={project} hasDueDate={hasDueDate} />}
      actions={actions}
      needsYou={waiting.length > 0}
      nextStep={
        firstTask ? (
          <ProjectNextStep
            title={waiting.length === 1 ? "This task waits for you" : `${waiting.length} tasks wait for you. The first one`}
            button={
              <Button variant="accent" asChild>
                <Link to={buildClientTaskDetailPath(firstTask.id)}>Open task</Link>
              </Button>
            }
          >
            {firstTask.title}
          </ProjectNextStep>
        ) : (
          nextStep
        )
      }
    >
      <RecordNumbers numbers={numbers} />
    </RecordHero>
  );
}
