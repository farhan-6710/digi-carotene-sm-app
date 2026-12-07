import { Link } from "react-router";

import type { ClientProjectsGroupProps } from "@/features/sm-projects/types/components";
import { projectKindLabel } from "@/features/sm-projects/utils/projectKindUtils";

/** One kind of project (SM, dev or other) in the client's project list. */
export function ClientProjectsGroup({ title, kind, projects, buildDetailPath }: ClientProjectsGroupProps) {
  if (projects.length === 0) return null;

  return (
    <>
      <div className="bg-muted/30 px-6 py-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </div>
      {projects.map((project) => (
        <div
          key={`${kind}-${project.id}`}
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
        >
          <div>
            <div className="text-sm font-medium text-foreground">
              <Link
                to={buildDetailPath(project.id)}
                className="hover:text-primary hover:underline"
              >
                {project.project_name}
              </Link>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {projectKindLabel(kind)} · Manager:{" "}
              {project.team_members?.member_name ?? "—"}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
