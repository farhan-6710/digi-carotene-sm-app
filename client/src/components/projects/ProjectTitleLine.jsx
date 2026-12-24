import { ClientNameLink } from "@/components/clients/ClientNameLink";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";

// The line below the name of a project, for the team: its status and its client
export function ProjectTitleLine({ project }) {
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <ProjectStatusLabel project={project} />
      <ClientNameLink clientId={project.client_id} name={project.clients?.client_name} />
    </span>
  );
}
