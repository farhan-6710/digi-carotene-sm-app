import { useQuery } from "@tanstack/react-query";

import { ClientProjectHero } from "@/components/client-portal/ClientProjectHero";
import { ClientProjectTasksSection } from "@/components/client-portal/ClientProjectTasksSection";
import { PageContent } from "@/components/layout/PageContent";
import { ProjectDetailsCard } from "@/components/projects/ProjectDetailsCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchClientTasks } from "@/services/tasks/taskPageService";
import { isTaskOfProject } from "@/utils/projects/isTaskOfProject";
import { buildClientTaskNumbers } from "@/utils/projects/projectNumbers";

const back = { to: CLIENT_PROJECTS_PATH, label: "Back to projects" };

// A development or other project of the client, view only, with its tasks. eyebrow: which kind of project it is.
// fetchProject: loads this kind of project
export function ClientProjectDetail({ eyebrow, queryKey, fetchProject }) {
  const { clientId } = useAuth();

  // Fetch the project and the tasks of the client
  const projectQuery = useQuery({ queryKey, queryFn: fetchProject });
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const project = projectQuery.data;
  const error = projectQuery.error?.message;
  const reload = () => void projectQuery.refetch();

  if (projectQuery.isPending || tasksQuery.isPending) return <DetailPageSkeleton back={back} hasPicture />;

  if (!project || !clientId || project.client_id !== clientId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Project" back={back} />
        <ErrorBanner message={error ?? "Project not found."} onRetry={reload} />
      </section>
    );
  }

  const tasks = tasksQuery.data?.filter((task) => isTaskOfProject(task, project.id));

  return (
    <PageContent className="space-y-5">
      <ClientProjectHero
        project={project}
        eyebrow={eyebrow}
        back={back}
        numbers={buildClientTaskNumbers(project, tasks, new Date())}
        tasks={tasks ?? []}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <RecordColumns side={<ProjectDetailsCard project={project} />}>
        <ClientProjectTasksSection projectId={project.id} />
      </RecordColumns>
    </PageContent>
  );
}
