import { useLocation, useNavigate, useParams } from "react-router";
import { Pencil } from "lucide-react";

import { DevProjectDialog } from "@/features/dev-projects/components/DevProjectDialog";
import { DevProjectProfileCard } from "@/features/dev-projects/components/DevProjectProfileCard";
import { DEV_PROJECTS_MANAGEMENT_PATH } from "@/features/dev-projects/constants/routes";
import { useDevProjectDetailQuery } from "@/features/dev-projects/hooks/useDevProjectDetailQuery";
import { useDevProjectDialog } from "@/features/dev-projects/hooks/useDevProjectDialog";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { ProjectTasksSection } from "@/features/tasks-management/components/ProjectTasksSection";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";
import { Button } from "@/shared/ui/button";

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
