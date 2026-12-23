import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";
import { Pencil } from "lucide-react";

import { PageContent } from "@/components/layout/PageContent";
import { OtherProjectFormDialog } from "@/components/projects/OtherProjectFormDialog";
import { OtherProjectProfileCard } from "@/components/projects/OtherProjectProfileCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProjectTasksSection } from "@/components/tasks/ProjectTasksSection";
import { Button } from "@/components/ui/button";
import { OTHER_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/otherProjectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchOtherProject } from "@/services/projects/otherProjectsService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: OTHER_PROJECTS_MANAGEMENT_PATH, label: "Back to other projects" };

// An other project: profile and tasks
export function OtherProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const canEdit = can("projects.update");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the project
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.OTHER_PROJECT(projectId),
    queryFn: () => fetchOtherProject(projectId),
  });
  const project = projectQuery.data;
  const error = projectQuery.error?.message;
  const reload = () => void projectQuery.refetch();

  if (projectQuery.isPending) return <DetailPageSkeleton back={back} />;

  if (!project) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Other project" description="Project details." back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="Review other project details, start date, and ETA."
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

      <OtherProjectProfileCard project={project} />
      <ProjectTasksSection projectId={project.id} projectKind="other" />

      {canEdit ? (
        <OtherProjectFormDialog
          project={project}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onDeleted={() => goBack(navigate, location, OTHER_PROJECTS_MANAGEMENT_PATH)}
        />
      ) : null}
    </PageContent>
  );
}
