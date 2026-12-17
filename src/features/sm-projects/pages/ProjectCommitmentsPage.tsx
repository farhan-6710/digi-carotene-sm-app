import { useMemo, useState } from "react";

import { ProjectCommitmentsTable } from "@/features/sm-projects/components/ProjectCommitmentsTable";
import { buildProjectDetailPath } from "@/features/sm-projects/constants/routes";
import { useProjectsQuery } from "@/features/sm-projects/hooks/useProjectsQuery";
import { buildProjectCommitmentRows } from "@/features/sm-projects/utils/projectCommitmentsUtils";
import { ActiveStatusFilter } from "@/shared/components/ActiveStatusFilter";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { PageShell } from "@/shared/components/PageShell";
import type { ActiveStatusFilterId } from "@/shared/constants/activeStatusFilter";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/shared/constants/activeStatusFilter";
import { filterByActiveStatus } from "@/shared/utils/activeStatusFilterUtils";
import { matchesListingSearch } from "@/shared/utils/listingSearch";

export function ProjectCommitmentsPage() {
  const { projects, isLoading, error } = useProjectsQuery();
  const [statusFilter, setStatusFilter] =
    useState<ActiveStatusFilterId>("active");
  const [searchQuery, setSearchQuery] = useState("");

  const rows = useMemo(() => {
    const filtered = filterByActiveStatus(projects, statusFilter).filter(
      (project) =>
        matchesListingSearch(searchQuery, [
          project.project_name,
          project.clients?.client_name,
        ]),
    );
    return buildProjectCommitmentRows(filtered, buildProjectDetailPath);
  }, [projects, searchQuery, statusFilter]);

  return (
    <PageShell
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
            <ListingFiltersChrome
              title="Commitment filters"
              activeCount={
                (searchQuery.trim() ? 1 : 0) + (statusFilter !== "active" ? 1 : 0)
              }
            >
              <ListingSearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search projects"
                disabled={isLoading}
              />
              <ActiveStatusFilter
                value={statusFilter}
                onChange={(value) =>
                  setStatusFilter(value as ActiveStatusFilterId)
                }
                options={PROJECT_STATUS_FILTER_OPTIONS}
                disabled={isLoading}
                placeholder="Filter projects"
              />
            </ListingFiltersChrome>
          }
        />
      )}
    </PageShell>
  );
}
