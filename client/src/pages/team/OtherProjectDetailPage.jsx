import { useLocation, useNavigate, useParams } from "react-router";
import { Pencil } from "lucide-react";

import { OtherProjectDialog } from "@/components/projects/OtherProjectDialog";
import { OtherProjectProfileCard } from "@/components/projects/OtherProjectProfileCard";
import { OTHER_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/otherProjectsRoutes";
import { useOtherProjectDetailQuery } from "@/hooks/projects/useOtherProjectDetailQuery";
import { useOtherProjectDialog } from "@/hooks/projects/useOtherProjectDialog";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { navigateBackOrFallback } from "@/utils/shared/navigateBackOrFallback";
import { Button } from "@/components/ui/button";

export function OtherProjectDetailPage() {
  const { projectId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const { project, isLoading, error, setError, reload } =
    useOtherProjectDetailQuery(projectId);
  const { openEditDialog, dialog } = useOtherProjectDialog({
    reload,
    setError,
  });
  const canEdit = can("projects.update");

  if (isLoading && !project) {
    return <DetailPageLoading backButton={<BackLinkButton to={OTHER_PROJECTS_MANAGEMENT_PATH} label="Back to other projects" />} />;
  }

  if (!project) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Other project"
          description="Project details."
          backButton={<BackLinkButton to={OTHER_PROJECTS_MANAGEMENT_PATH} label="Back to other projects" />}
        />
        <ErrorBanner message={error ?? "Project not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="Review other project details, start date, and ETA."
        backButton={<BackLinkButton to={OTHER_PROJECTS_MANAGEMENT_PATH} label="Back to other projects" />}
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

      <OtherProjectProfileCard project={project} />

      <ProjectTasksSection projectId={project.id} projectKind="other" />

      {canEdit ? (
        <OtherProjectDialog
          {...dialog}
          onDelete={
            dialog.onDelete
              ? async () => {
                  await dialog.onDelete?.();
                  navigateBackOrFallback(
                    navigate,
                    location,
                    OTHER_PROJECTS_MANAGEMENT_PATH,
                  );
                }
              : undefined
          }
        />
      ) : null}
    </PageContent>
  );
}
