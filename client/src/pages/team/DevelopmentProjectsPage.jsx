import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { DevProjectFormDialog } from "@/components/projects/DevProjectFormDialog";
import { ProjectsTable } from "@/components/projects/ProjectsTable";
import { DevProjectsTableRow } from "@/components/projects/DevProjectsTableRow";
import { ProjectsTabs } from "@/components/projects/ProjectsTabs";
import { Button } from "@/components/ui/button";
import { DEV_PROJECTS_TABLE } from "@/constants/projects/devProjectsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { deleteDevProjectsByIds, fetchDevProjects } from "@/services/projects/devProjectsService";
import { filterByDevProjectStatus } from "@/utils/projects/devProjectStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The list of development projects
export function DevelopmentProjectsPage() {
  const { can } = usePermissions();
  const canCreate = can("projects.create");
  const canEdit = can("projects.update");

  // The filters
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");

  // The form dialog. No project means a new one
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  // Fetch the projects using the projects API
  const projects = useQuery({ queryKey: QUERY_KEYS.DEV_PROJECTS, queryFn: fetchDevProjects });

  const openForm = (project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const shownProjects = filterByDevProjectStatus(projects.data ?? [], statusFilter).filter((project) =>
    matchesTableSearch(searchQuery, [
      project.project_name,
      project.clients?.client_name,
      project.team_members?.member_name,
      project.description,
    ]),
  );

  return (
    <PageLayout
      heading="Projects"
      description="Manage client development projects and environment links."
      tabs={<ProjectsTabs activeId="development" />}
      error={projects.error?.message}
      onRetry={() => void projects.refetch()}
      actions={
        canCreate ? (
          <Button onClick={() => openForm(null)}>
            <Plus />
            Add Project
          </Button>
        ) : null
      }
      dialog={
        canCreate || canEdit ? (
          <DevProjectFormDialog project={editingProject} open={isFormOpen} onOpenChange={setIsFormOpen} />
        ) : null
      }
    >
      {projects.isLoadingError ? null : (
        <ProjectsTable
          table={DEV_PROJECTS_TABLE}
          Row={DevProjectsTableRow}
          projects={shownProjects}
          isLoading={projects.isPending}
          canEdit={canEdit}
          canDelete={can("projects.delete")}
          onEditProject={openForm}
          deleteByIds={deleteDevProjectsByIds}
          deletedMessage="Selected development projects deleted."
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          emptyAction={canCreate ? { label: "Add project", onClick: () => openForm(null) } : undefined}
        />
      )}
    </PageLayout>
  );
}
