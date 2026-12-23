import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientProjectsTable } from "@/components/client-portal/ClientProjectsTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { fetchDevProjectsByClientId } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsByClientId } from "@/services/projects/otherProjectsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { buildClientProjectRows } from "@/utils/client-portal/clientProjectRows";
import { projectKindLabel } from "@/utils/projects/projectKindUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The projects of the client, all three kinds in one table
export function ClientProjectsPage() {
  const { clientId, clientQuery, problem } = useOwnClient();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch the social media, development and other projects
  const smProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const devProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_DEV_PROJECTS(clientId),
    queryFn: () => fetchDevProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const otherProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_OTHER_PROJECTS(clientId),
    queryFn: () => fetchOtherProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const queries = [smProjects, devProjects, otherProjects];
  const failed = queries.filter((query) => query.isError);

  const rows = buildClientProjectRows({
    smProjects: smProjects.data ?? [],
    devProjects: devProjects.data ?? [],
    otherProjects: otherProjects.data ?? [],
  });
  const shownRows = rows.filter((project) =>
    matchesTableSearch(searchQuery, [
      project.project_name,
      project.manager_name,
      projectKindLabel(project.project_kind),
    ]),
  );

  const isLoading = clientQuery.isPending || queries.some((query) => query.isPending);
  const isSearching = searchQuery.trim() !== "";

  // When one kind did not load, the others still show. Without any row the table would wrongly say "No projects"
  const isTableHidden = problem || (rows.length === 0 && queries.some((query) => query.isLoadingError));

  return (
    <PageLayout
      heading="Projects"
      description="Everything we do for you. Open a project for its posts, its tasks and the people who work on it."
      error={problem ?? failed[0]?.error.message}
      onRetry={problem ? undefined : () => failed.forEach((query) => void query.refetch())}
    >
      {isTableHidden ? null : (
        <ClientProjectsTable
          projects={shownRows}
          isLoading={isLoading}
          emptyPicture={isSearching ? "nothing-found" : "no-projects"}
          emptyMessage={isSearching ? "No projects match this search." : "No projects yet."}
          filters={
            <TableFilters
              search={
                <TableSearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search projects"
                  disabled={isLoading}
                />
              }
            />
          }
        />
      )}
    </PageLayout>
  );
}
