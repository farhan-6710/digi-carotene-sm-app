import { CalendarCheck } from "lucide-react";

import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { PersonName } from "@/components/shared/PersonName";
import { DetailFact } from "@/components/shared/DetailFact";
import { getProjectStatus } from "@/utils/projects/projectStatus";

// The line below the name of a project: its status, who manages it and, with hasDueDate, until when it runs.
// A guest does not get the status
export function ProjectFacts({ project, hasDueDate = false }) {
  const managerName = project.team_members?.member_name;

  return (
    <>
      {getProjectStatus(project) ? (
        <DetailFact label="Status">
          <ProjectStatusLabel project={project} />
        </DetailFact>
      ) : null}
      {managerName ? (
        <DetailFact label="Manager">
          <PersonName name={managerName} />
        </DetailFact>
      ) : null}
      {hasDueDate && project.eta_date ? (
        <DetailFact icon={CalendarCheck} label="Due date">
          <ProjectDueDate project={project} />
        </DetailFact>
      ) : null}
    </>
  );
}
