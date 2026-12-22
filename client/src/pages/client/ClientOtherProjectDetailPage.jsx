import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { OtherProjectProfileCard } from "@/components/projects/OtherProjectProfileCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchOtherProjectById } from "@/services/projects/otherProjectsService";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

const backButton = <BackLinkButton to={CLIENT_PROJECTS_PATH} label="Back to projects" />;

// One other project of the client, view only, with its tasks
export function ClientOtherProjectDetailPage() {
  const { projectId } = useParams();
  const { clientId } = useAuth();

  // Fetch the project
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.OTHER_PROJECT(projectId),
    queryFn: () => fetchOtherProjectById(projectId),
  });
  const project = projectQuery.data;
  const error = projectQuery.error?.message;

  if (projectQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  if (!project || !clientId || project.client_id !== clientId) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={() => void projectQuery.refetch()} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="View-only other project details for your brand."
        backButton={backButton}
      />
      {error ? <ErrorBanner message={error} onRetry={() => void projectQuery.refetch()} /> : null}
      <OtherProjectProfileCard project={project} hideClientLink />
      <ClientProjectTasksSection projectId={project.id} />
    </PageContent>
  );
}
