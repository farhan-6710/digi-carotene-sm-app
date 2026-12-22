import { useMemo, useState } from "react";

import { ClientProjectsTable } from "@/components/client-portal/ClientProjectsTable";
import { buildClientPortalProjectRows } from "@/constants/client-portal/projectsDirectory";
import {
  buildClientDevProjectDetailPath,
  buildClientOtherProjectDetailPath,
  buildClientProjectDetailPath,
} from "@/constants/routes/clientPortalRoutes";
import { useClientPortal } from "@/hooks/client-portal/useClientPortal";
import { PageLayout } from "@/components/layout/PageLayout";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { projectKindLabel } from "@/utils/projects/projectKindUtils";

export function ClientProjectsPage() {
  const { projects, devProjects, otherProjects, loading, error } =
    useClientPortal();
  const [searchQuery, setSearchQuery] = useState("");

  const rows = useMemo(
    () =>
      buildClientPortalProjectRows(
        projects,
        buildClientProjectDetailPath,
        devProjects,
        buildClientDevProjectDetailPath,
        otherProjects,
        buildClientOtherProjectDetailPath,
      ),
    [devProjects, otherProjects, projects],
  );

  const filteredProjects = useMemo(
    () =>
      rows.filter((project) =>
        matchesTableSearch(searchQuery, [
          project.project_name,
          project.manager_name,
          projectKindLabel(project.project_kind),
        ]),
      ),
    [rows, searchQuery],
  );

  return (
    <PageLayout
      heading="Projects"
      description="View-only list of your brand’s social media, development, and other projects."
      error={error && !loading ? error : null}
    >
      {error && projects.length + devProjects.length + otherProjects.length === 0 ? null : (
        <ClientProjectsTable
          projects={filteredProjects}
          isLoading={loading}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
        />
      )}
    </PageLayout>
  );
}
