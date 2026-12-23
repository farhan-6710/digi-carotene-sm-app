import { format, parseISO } from "date-fns";
import { Link } from "react-router";

import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { ProjectTeamAvatars } from "@/components/projects/ProjectTeamAvatars";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { cn } from "@/lib/utils";
import { getProjectStatus } from "@/utils/projects/projectStatus";

// One fact: its name and the value below it
function Fact({ label, className, children }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words">{children}</dd>
    </div>
  );
}

// The card at the top of a project of any kind: client, status, manager, due date, team and links.
// What is not passed or not known is left out. isTeamView: names open the pages of the team portal.
export function ProjectFacts({ project, teamMembers, isTeamView = false, shareButton }) {
  const clientName = project.clients?.client_name ?? "—";
  const hasLinks = "socials" in project || "repo_url" in project;

  return (
    <div className="rounded-xl border bg-card">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-4 py-4 sm:px-5 xl:grid-cols-4">
        <Fact label="Client">
          {isTeamView && project.client_id ? (
            <Link to={buildClientDetailPath(project.client_id)} className="text-primary hover:underline">
              {clientName}
            </Link>
          ) : (
            clientName
          )}
        </Fact>
        {getProjectStatus(project) ? (
          <Fact label="Status">
            <ProjectStatusLabel project={project} />
          </Fact>
        ) : null}
        <Fact label="Manager">{project.team_members?.member_name ?? "—"}</Fact>
        <Fact label="Due">
          <ProjectDueDate project={project} />
        </Fact>
        {hasLinks ? (
          <Fact label="Links" className="max-sm:col-span-2">
            <ProjectLinks project={project} />
          </Fact>
        ) : null}
        {teamMembers ? (
          <Fact label="Team">
            <ProjectTeamAvatars members={teamMembers} isLinked={isTeamView} />
          </Fact>
        ) : null}
        <Fact label="Start">
          {project.start_date ? format(parseISO(project.start_date), "MMM d, yyyy") : "—"}
        </Fact>
        <Fact label="Added">{format(new Date(project.created_at), "MMM d, yyyy")}</Fact>
        {shareButton ? (
          <Fact label="Link for a guest" className="max-sm:col-span-2">
            {shareButton}
          </Fact>
        ) : null}
      </dl>
      {project.description?.trim() ? (
        <div className="border-t px-4 py-4 sm:px-5">
          <p className="max-w-prose whitespace-pre-wrap text-muted-foreground">{project.description}</p>
        </div>
      ) : null}
    </div>
  );
}
