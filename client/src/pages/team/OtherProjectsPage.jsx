import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { OtherProjectFormDialog } from "@/components/projects/OtherProjectFormDialog";
import { ProjectsTable } from "@/components/projects/ProjectsTable";
import { OtherProjectsTableRow } from "@/components/projects/OtherProjectsTableRow";
import { ProjectsTabs } from "@/components/projects/ProjectsTabs";
import { Button } from "@/components/ui/button";
import { OTHER_PROJECTS_TABLE } from "@/constants/projects/otherProjectsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { deleteOtherProjectsByIds, fetchOtherProjects } from "@/services/projects/otherProjectsService";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The list of other projects
export function OtherProjectsPage() {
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
  const projects = useQuery({ queryKey: QUERY_KEYS.OTHER_PROJECTS, queryFn: fetchOtherProjects });

  const openForm = (project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const shownProjects = filterByActiveStatus(projects.data ?? [], statusFilter).filter((project) =>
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
      description="Manage projects that are not social media or development work."
      tabs={<ProjectsTabs activeId="other" />}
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
          <OtherProjectFormDialog project={editingProject} open={isFormOpen} onOpenChange={setIsFormOpen} />
        ) : null
      }
    >
      {projects.isLoadingError ? null : (
        <ProjectsTable
          table={OTHER_PROJECTS_TABLE}
          Row={OtherProjectsTableRow}
          projects={shownProjects}
          isLoading={projects.isPending}
          canEdit={canEdit}
          canDelete={can("projects.delete")}
          onEditProject={openForm}
          deleteByIds={deleteOtherProjectsByIds}
          deletedMessage="Selected other projects deleted."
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
