import { useQuery } from "@tanstack/react-query";

import { ProjectCommitmentsTable } from "@/components/projects/ProjectCommitmentsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PROJECT_COMMITMENTS_DASHBOARD_LIMIT, PROJECT_COMMITMENTS_PATH } from "@/constants/projects/projectCommitments";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { buildProjectCommitmentRows } from "@/utils/projects/projectCommitmentsUtils";

// The active projects that promise the most content
export function TeamProjectCommitments({ dateFilterProps }) {
  // Fetch every project the member may open, not only their own
  const projects = useQuery({ queryKey: QUERY_KEYS.ALL_SM_PROJECTS, queryFn: fetchAllProjects });
  const activeProjects = (projects.data ?? []).filter((project) => project.is_active);
  const rows = buildProjectCommitmentRows(activeProjects, buildProjectDetailPath);

  return (
    <>
      {projects.error ? (
        <ErrorBanner message={projects.error.message} onRetry={() => void projects.refetch()} />
      ) : null}
      {projects.isLoadingError ? null : (
        <ProjectCommitmentsTable
          rows={rows.slice(0, PROJECT_COMMITMENTS_DASHBOARD_LIMIT)}
          isLoading={projects.isPending}
          dateFilterProps={dateFilterProps}
          viewAllPath={PROJECT_COMMITMENTS_PATH}
          paginated={false}
          title="Project commitments"
          description="Top projects by committed content volume."
        />
      )}
    </>
  );
}
