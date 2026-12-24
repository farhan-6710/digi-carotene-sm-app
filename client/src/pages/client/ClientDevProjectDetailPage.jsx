import { useParams } from "react-router";

import { ClientProjectDetail } from "@/components/client-portal/ClientProjectDetail";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchDevProject } from "@/services/projects/devProjectsService";

// One development project of the client
export function ClientDevProjectDetailPage() {
  const { projectId } = useParams();
  return (
    <ClientProjectDetail
      eyebrow="Development"
      queryKey={QUERY_KEYS.DEV_PROJECT(projectId)}
      fetchProject={() => fetchDevProject(projectId)}
    />
  );
}
