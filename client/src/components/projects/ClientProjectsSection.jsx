import { Link } from "react-router";

import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { SectionCard } from "@/components/shared/SectionCard";
import { buildDevProjectDetailPath } from "@/constants/routes/devProjectsRoutes";
import { buildOtherProjectDetailPath } from "@/constants/routes/otherProjectsRoutes";
import { buildProjectDetailPath, PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { filterProjectsByStatus } from "@/utils/projects/projectStatus";
import { projectKindLabel } from "@/utils/projects/projectKindUtils";

const buildPath = { sm: buildProjectDetailPath, dev: buildDevProjectDetailPath, other: buildOtherProjectDetailPath };

// The projects of a client, all three kinds, the running ones first. On the client page of the team portal
export function ClientProjectsSection({ projects, devProjects, otherProjects }) {
  const { can } = usePermission();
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
          description="No projects yet."
          aside={can("projects.create") ? <DashboardCardLink to={PROJECTS_PATH}>Add a project</DashboardCardLink> : null}
        />
      </FadeIn>
    );
  }

  return (
    <FadeIn as="section" className="raised-card">
      <h2 className="border-b px-4 py-3 section-title sm:px-5">Projects</h2>
      <PagedList
        rows={all}
        renderRow={(project) => (
          <li key={project.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <Link to={buildPath[project.kind](project.id)} className="font-semibold wrap-anywhere hover:text-primary hover:underline">
                {project.project_name}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">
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
