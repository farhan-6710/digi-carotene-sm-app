import { Link } from "react-router";

import { CardLink } from "@/components/shared/CardLink";
import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { SectionCard } from "@/components/shared/SectionCard";
import { PROJECTS_PATH, PROJECT_PAGES } from "@/constants/routes/projectsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { filterProjectsByStatus } from "@/utils/projects/projectStatus";
import { projectKindLabel } from "@/utils/projects/projectKind";

// The projects of a client, all three kinds, the running ones first. On the client page of the team portal
export function ClientProjectsSection({ projects, devProjects, otherProjects }) {
  const { can, getScope } = usePermission();
  const all = filterProjectsByStatus(
    [
      ...projects.map((project) => ({ ...project, kind: "sm" })),
      ...devProjects.map((project) => ({ ...project, kind: "dev" })),
      ...otherProjects.map((project) => ({ ...project, kind: "other" })),
    ],
    "all",
  );

  if (all.length === 0) {
    return (
      <FadeIn>
        <SectionCard
          title="Projects"
          description={getScope("projects.read") === "all" ? "No projects yet." : "You have no projects for this client."}
          aside={can("projects.create") ? <CardLink to={PROJECTS_PATH}>Add a project</CardLink> : null}
        />
      </FadeIn>
    );
  }

  return (
    <FadeIn as="section" className="card-surface">
      <h2 className="border-b px-card py-2.5 section-title">Projects</h2>
      <PagedList
        rows={all}
        renderRow={(project) => (
          <li key={project.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-card py-2.5 transition-colors hover:bg-accent/50">
            <div className="min-w-0">
              <Link to={PROJECT_PAGES[project.kind](project.id)} className="font-semibold wrap-anywhere hover:text-primary hover:underline">
                {project.project_name}
              </Link>
              <p className="text-xs text-muted-foreground">
                {projectKindLabel(project.kind)}, managed by {project.team_members?.member_name ?? "nobody"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              {project.eta_date ? (
                <span className="text-muted-foreground">
                  Due <ProjectDueDate project={project} />
                </span>
              ) : null}
              <ProjectStatusLabel project={project} />
            </div>
          </li>
        )}
      />
    </FadeIn>
  );
}
