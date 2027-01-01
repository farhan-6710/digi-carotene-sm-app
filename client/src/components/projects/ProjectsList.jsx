import { useState } from "react";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { ProjectFilters } from "@/components/projects/ProjectFilters";
import { ProjectsTable } from "@/components/projects/ProjectsTable";
import { ProjectsTabs } from "@/components/projects/ProjectsTabs";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { filterProjectsByStatus } from "@/utils/projects/projectStatus";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The page with the projects of one kind: tabs, search, filter, list and "Add project".
// projects: the query. AddSheet: the form of this kind. The other props go to ProjectsTable
export function ProjectsList({
  activeTab,
  title,
  description,
  projects,
  AddSheet,
  statusOptions = PROJECT_STATUS_FILTER_OPTIONS,
  hasLinks,
  buildPath,
  deleteByIds,
}) {
  const { can } = usePermission();
  const [status, setStatus] = useUrlParam("status", "active", statusOptions.map((option) => option.value));
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const shownProjects = filterProjectsByStatus(projects.data ?? [], status).filter((project) =>
    matchesTableSearch(searchQuery, [
      project.project_name,
      project.clients?.client_name,
      project.team_members?.member_name,
      project.description,
    ]),
  );

  const canAdd = can("projects.create");
  const hasFilters = searchQuery.trim() !== "" || (projects.data?.length > 0 && status !== "all");
  const firstSteps = canAdd ? "No projects yet. Add the first one." : "No projects yet. Your manager puts you on one.";

  return (
    <PageLayout
      heading="Projects"
      description={description}
      tabs={<ProjectsTabs activeId={activeTab} />}
      error={projects.error?.message}
      onRetry={() => void projects.refetch()}
      actions={
        <PermissionButton permission="projects.create" variant="primary" type="button" onClick={() => setIsAdding(true)}>
          <Plus aria-hidden="true" />
          Add project
        </PermissionButton>
      }
      dialog={isAdding ? <AddSheet project={null} onClose={() => setIsAdding(false)} /> : null}
    >
      {projects.isLoadingError ? null : (
        <ProjectsTable
          title={title}
          projects={shownProjects}
          isLoading={projects.isPending}
          hasLinks={hasLinks}
          buildPath={buildPath}
          deleteByIds={can("projects.delete") ? deleteByIds : undefined}
          emptyPicture={hasFilters ? "nothing-found" : "no-projects"}
          emptyMessage={hasFilters ? "No projects match the search and filter." : firstSteps}
          emptyAction={canAdd && !hasFilters ? { label: "Add project", onClick: () => setIsAdding(true) } : undefined}
          filters={
            <ProjectFilters
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              status={status}
              onStatusChange={setStatus}
              statusOptions={statusOptions}
              disabled={projects.isPending}
            />
          }
        />
      )}
    </PageLayout>
  );
}
