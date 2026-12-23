import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";
import { Pencil } from "lucide-react";

import { PageContent } from "@/components/layout/PageContent";
import { DevProjectFormDialog } from "@/components/projects/DevProjectFormDialog";
import { DevProjectProfileCard } from "@/components/projects/DevProjectProfileCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { Button } from "@/components/ui/button";
import { DEV_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/devProjectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchDevProject } from "@/services/projects/devProjectsService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: DEV_PROJECTS_MANAGEMENT_PATH, label: "Back to development projects" };

// A development project: profile and tasks
export function DevProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const canEdit = can("projects.update");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the project
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.DEV_PROJECT(projectId),
    queryFn: () => fetchDevProject(projectId),
  });
  const project = projectQuery.data;
  const error = projectQuery.error?.message;
  const reload = () => void projectQuery.refetch();

  if (projectQuery.isPending) return <DetailPageSkeleton back={back} />;

  if (!project) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Development project" description="Project details." back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="Review development project details and environment links."
        back={back}
        actions={
          canEdit ? (
            <Button type="button" variant="outline" onClick={() => setIsFormOpen(true)}>
              <Pencil />
              Edit
            </Button>
          ) : null
        }
      />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      <DevProjectProfileCard project={project} />
      <ProjectTasksSection projectId={project.id} projectKind="dev" />

      {canEdit ? (
        <DevProjectFormDialog
          project={project}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onDeleted={() => goBack(navigate, location, DEV_PROJECTS_MANAGEMENT_PATH)}
        />
      ) : null}
    </PageContent>
  );
}
