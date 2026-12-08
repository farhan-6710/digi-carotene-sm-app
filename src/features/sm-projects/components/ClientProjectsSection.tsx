import { Link } from "react-router";

import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import {
  buildDevProjectDetailPath,
  DEV_PROJECTS_MANAGEMENT_PATH,
} from "@/features/dev-projects/constants/routes";
import {
  buildOtherProjectDetailPath,
  OTHER_PROJECTS_MANAGEMENT_PATH,
} from "@/features/other-projects/constants/routes";
import {
  buildProjectDetailPath,
  PROJECTS_MANAGEMENT_PATH,
} from "@/features/sm-projects/constants/routes";
import { ClientProjectsGroup } from "@/features/sm-projects/components/ClientProjectsGroup";
import type { ClientProjectsSectionProps } from "@/features/sm-projects/types/components";

export function ClientProjectsSection({
  projects,
  devProjects,
  otherProjects,
  isLoading,
}: ClientProjectsSectionProps) {
  const hasAny =
    projects.length > 0 || devProjects.length > 0 || otherProjects.length > 0;

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-5">
        <div className="text-sm font-semibold">Projects</div>
        <p className="mt-1 text-xs text-muted-foreground">
          Social media, development, and other projects linked to this client.
        </p>
      </div>

      {isLoading ? (
        <RowsSkeleton className="px-6" />
      ) : !hasAny ? (
        <div className="px-6 py-8 text-sm text-muted-foreground">
          No projects yet.{" "}
          <Link
            to={PROJECTS_MANAGEMENT_PATH}
            className="text-primary hover:underline"
          >
            Create a social media project
          </Link>
          ,{" "}
          <Link
            to={DEV_PROJECTS_MANAGEMENT_PATH}
            className="text-primary hover:underline"
          >
            a development project
          </Link>
          , or{" "}
          <Link
            to={OTHER_PROJECTS_MANAGEMENT_PATH}
            className="text-primary hover:underline"
          >
            another project
          </Link>
          .
        </div>
      ) : (
        <div className="divide-y divide-border">
          <ClientProjectsGroup
            title="Social media projects"
            kind="sm"
            projects={projects}
            buildDetailPath={buildProjectDetailPath}
          />
          <ClientProjectsGroup
            title="Development projects"
            kind="dev"
            projects={devProjects}
            buildDetailPath={buildDevProjectDetailPath}
          />
          <ClientProjectsGroup
            title="Other projects"
            kind="other"
            projects={otherProjects}
            buildDetailPath={buildOtherProjectDetailPath}
          />
        </div>
      )}
    </div>
  );
}
