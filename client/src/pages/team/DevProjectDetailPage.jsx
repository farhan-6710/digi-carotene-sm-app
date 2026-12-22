import { useLocation, useNavigate, useParams } from "react-router";
import { Pencil } from "lucide-react";

import { DevProjectDialog } from "@/components/projects/DevProjectDialog";
import { DevProjectProfileCard } from "@/components/projects/DevProjectProfileCard";
import { DEV_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/devProjectsRoutes";
import { useDevProjectDetailQuery } from "@/hooks/projects/useDevProjectDetailQuery";
import { useDevProjectDialog } from "@/hooks/projects/useDevProjectDialog";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { navigateBackOrFallback } from "@/utils/shared/navigateBackOrFallback";
import { Button } from "@/components/ui/button";

export function DevProjectDetailPage() {
  const { projectId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const { project, isLoading, error, setError, reload } =
    useDevProjectDetailQuery(projectId);
  const { openEditDialog, dialog } = useDevProjectDialog({
    reload,
    setError,
  });
  const canEdit = can("projects.update");

  if (isLoading && !project) {
    return <DetailPageLoading backButton={<BackLinkButton to={DEV_PROJECTS_MANAGEMENT_PATH} label="Back to development projects" />} />;
  }

  if (!project) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Development project"
          description="Project details."
          backButton={<BackLinkButton to={DEV_PROJECTS_MANAGEMENT_PATH} label="Back to development projects" />}
        />
        <ErrorBanner message={error ?? "Project not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="Review development project details and environment links."
        backButton={<BackLinkButton to={DEV_PROJECTS_MANAGEMENT_PATH} label="Back to development projects" />}
        actions={
          canEdit ? (
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => openEditDialog(project)}
            >
              <Pencil className="mr-2 size-4" />
              Edit
            </Button>
          ) : null
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <DevProjectProfileCard project={project} />

      <ProjectTasksSection projectId={project.id} projectKind="dev" />

      {canEdit ? (
        <DevProjectDialog
          {...dialog}
          onDelete={
            dialog.onDelete
              ? async () => {
                  await dialog.onDelete?.();
                  navigateBackOrFallback(
                    navigate,
                    location,
                    DEV_PROJECTS_MANAGEMENT_PATH,
                  );
                }
              : undefined
          }
        />
      ) : null}
    </PageContent>
  );
}
