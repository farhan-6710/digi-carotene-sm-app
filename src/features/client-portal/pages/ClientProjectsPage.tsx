import { useMemo, useState } from "react";

import { ClientProjectsTable } from "@/features/client-portal/components/ClientProjectsTable";
import { buildClientPortalProjectRows } from "@/features/client-portal/constants/projectsDirectory";
import {
  buildClientDevProjectDetailPath,
  buildClientOtherProjectDetailPath,
  buildClientProjectDetailPath,
} from "@/features/client-portal/constants/routes";
import { useClientPortal } from "@/features/client-portal/hooks/useClientPortal";
import { PageShell } from "@/shared/components/PageShell";
import { matchesListingSearch } from "@/shared/utils/listingSearch";
import { projectKindLabel } from "@/features/sm-projects/utils/projectKindUtils";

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
        matchesListingSearch(searchQuery, [
          project.project_name,
          project.manager_name,
          projectKindLabel(project.project_kind),
        ]),
      ),
    [rows, searchQuery],
  );

  return (
    <PageShell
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
    </PageShell>
  );
}
