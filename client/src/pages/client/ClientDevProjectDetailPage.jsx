import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { DevProjectProfileCard } from "@/components/projects/DevProjectProfileCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchDevProjectById } from "@/services/projects/devProjectsService";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

export function ClientDevProjectDetailPage() {
  const { projectId } = useParams();
  const { clientId } = useAuth();

  // Fetch the project
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.DEV_PROJECT(projectId),
    queryFn: () => fetchDevProjectById(projectId),
  });
  const project = projectQuery.data;
  const error = projectQuery.error?.message;
  const belongsToClient = Boolean(
    project && clientId && project.client_id === clientId,
  );

  if (projectQuery.isPending) {
    return <DetailPageLoading backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />} />;
  }

  if (!project || !belongsToClient) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={() => void projectQuery.refetch()} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="View-only development project details for your brand."
        backButton={<BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />}
      />
      {error ? <ErrorBanner message={error} onRetry={() => void projectQuery.refetch()} /> : null}
      <DevProjectProfileCard project={project} hideClientLink />
      <ClientProjectTasksSection projectId={project.id} />
    </PageContent>
  );
}
