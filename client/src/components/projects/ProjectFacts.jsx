import { CalendarCheck } from "lucide-react";

import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { PersonName } from "@/components/shared/PersonName";
import { RecordFact } from "@/components/shared/DetailFact";
import { getProjectStatus } from "@/utils/projects/projectStatus";

// The line below the name of a project: its status, who manages it and, with hasDueDate, until when it runs.
// A guest does not get the status
export function ProjectFacts({ project, hasDueDate = false }) {
  const managerName = project.team_members?.member_name;

  return (
    <>
      {getProjectStatus(project) ? (
        <RecordFact label="Status">
          <ProjectStatusLabel project={project} />
        </RecordFact>
      ) : null}
      {managerName ? (
        <RecordFact label="Manager">
          <PersonName name={managerName} />
        </RecordFact>
      ) : null}
      {hasDueDate && project.eta_date ? (
        <RecordFact icon={CalendarCheck} label="Due date">
          <ProjectDueDate project={project} />
        </RecordFact>
      ) : null}
    </>
  );
}
