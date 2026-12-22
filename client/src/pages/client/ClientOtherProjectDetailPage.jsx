import { useParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { OtherProjectProfileCard } from "@/components/projects/OtherProjectProfileCard";
import { useOtherProjectDetailQuery } from "@/hooks/projects/useOtherProjectDetailQuery";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

export function ClientOtherProjectDetailPage() {
  const { projectId = "" } = useParams();
  const { clientId } = useAuth();
  const { project, isLoading, error } = useOtherProjectDetailQuery(projectId);
  const belongsToClient = Boolean(
    project && clientId && project.client_id === clientId,
  );

  if (isLoading) {
    return <DetailPageLoading backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />} />;
  }

  if (!project || !belongsToClient) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />} />
        <ErrorBanner message={error ?? "Project not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="View-only other project details for your brand."
        backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />}
      />
      {error ? <ErrorBanner message={error} /> : null}
      <OtherProjectProfileCard project={project} hideClientLink />
      <ClientProjectTasksSection projectId={project.id} />
    </PageContent>
  );
}
