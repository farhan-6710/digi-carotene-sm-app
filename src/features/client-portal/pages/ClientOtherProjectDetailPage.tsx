import { useParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { ClientProjectTasksSection } from "@/features/client-portal/components/ClientProjectTasksSection";
import { CLIENT_PROJECTS_PATH } from "@/features/client-portal/constants/routes";
import { OtherProjectProfileCard } from "@/features/other-projects/components/OtherProjectProfileCard";
import { useOtherProjectDetailQuery } from "@/features/other-projects/hooks/useOtherProjectDetailQuery";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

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
