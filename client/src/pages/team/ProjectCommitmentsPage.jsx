import { useMemo, useState } from "react";

import { ProjectCommitmentsTable } from "@/components/projects/ProjectCommitmentsTable";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { useProjectsQuery } from "@/hooks/projects/useProjectsQuery";
import { buildProjectCommitmentRows } from "@/utils/projects/projectCommitmentsUtils";
import { ActiveStatusFilter } from "@/components/shared/ActiveStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { PageLayout } from "@/components/layout/PageLayout";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

export function ProjectCommitmentsPage() {
  const { projects, isLoading, error } = useProjectsQuery();
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");

  const rows = useMemo(() => {
    const filtered = filterByActiveStatus(projects, statusFilter).filter(
      (project) =>
        matchesTableSearch(searchQuery, [
          project.project_name,
          project.clients?.client_name,
        ]),
    );
    return buildProjectCommitmentRows(filtered, buildProjectDetailPath);
  }, [projects, searchQuery, statusFilter]);

  return (
    <PageLayout
      heading="Project commitments"
      description="Committed content counts across social media projects."
      error={error}
    >
      {error && projects.length === 0 ? null : (
        <ProjectCommitmentsTable
          rows={rows}
          isLoading={isLoading}
          showRank={false}
          emptyMessage={
            searchQuery.trim() || statusFilter !== "active"
              ? "No projects match those filters."
              : "No active projects yet."
          }
          filters={
            <TableFilters
              title="Commitment filters"
              activeCount={
                (searchQuery.trim() ? 1 : 0) + (statusFilter !== "active" ? 1 : 0)
              }
            >
              <TableSearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search projects"
                disabled={isLoading}
              />
              <ActiveStatusFilter
                value={statusFilter}
                onChange={(value) =>
                  setStatusFilter(value)
                }
                options={PROJECT_STATUS_FILTER_OPTIONS}
                disabled={isLoading}
                placeholder="Filter projects"
              />
            </TableFilters>
          }
        />
      )}
    </PageLayout>
  );
}
