import { useQuery } from "@tanstack/react-query";

import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { PageContent } from "@/components/layout/PageContent";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { useAuth } from "@/hooks/auth/useAuth";

const back = { to: CLIENT_PROJECTS_PATH, label: "Back to projects" };

// A development or other project of the client, view only, with its tasks. fetchProject: loads this kind of project
export function ClientProjectDetail({ queryKey, fetchProject }) {
  const { clientId } = useAuth();

  // Fetch the project
  const projectQuery = useQuery({ queryKey, queryFn: fetchProject });
  const project = projectQuery.data;
  const error = projectQuery.error?.message;
  const reload = () => void projectQuery.refetch();

  if (projectQuery.isPending) return <DetailPageSkeleton back={back} />;

  if (!project || !clientId || project.client_id !== clientId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Project" back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader heading={project.project_name} back={back} />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ProjectFacts project={project} />
      <ClientProjectTasksSection projectId={project.id} />
    </PageContent>
  );
}
