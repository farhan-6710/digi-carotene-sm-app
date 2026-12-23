import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { ProjectCommitmentsTable } from "@/components/projects/ProjectCommitmentsTable";
import { ProjectsTabs } from "@/components/projects/ProjectsTabs";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchProjects } from "@/services/projects/projectsService";
import { buildProjectCommitmentRows } from "@/utils/projects/projectCommitmentsUtils";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// How many posts of each type every social media project promises
export function ProjectCommitmentsPage() {
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch the projects using the projects API
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects });
  const isLoading = projects.isPending;

  const shownProjects = filterByActiveStatus(projects.data ?? [], statusFilter).filter((project) =>
    matchesTableSearch(searchQuery, [project.project_name, project.clients?.client_name]),
  );

  return (
    <PageLayout
      heading="Projects"
      description="Committed content counts across social media projects."
      tabs={<ProjectsTabs activeId="commitments" />}
      error={projects.error?.message}
      onRetry={() => void projects.refetch()}
    >
      {projects.isLoadingError ? null : (
        <ProjectCommitmentsTable
          rows={buildProjectCommitmentRows(shownProjects, buildProjectDetailPath)}
          isLoading={isLoading}
          showRank={false}
          emptyMessage={
            searchQuery.trim() || statusFilter !== "active"
              ? "No projects match those filters."
              : "No active projects yet."
          }
          filters={
            <TableFilters
              activeCount={statusFilter !== "active" ? 1 : 0}
              search={
                <TableSearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search projects"
                  disabled={isLoading}
                />
              }
            >
              <FilterSelect
                label="Status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={PROJECT_STATUS_FILTER_OPTIONS}
                isActive={statusFilter !== "active"}
                disabled={isLoading}
              />
            </TableFilters>
          }
        />
      )}
    </PageLayout>
  );
}
