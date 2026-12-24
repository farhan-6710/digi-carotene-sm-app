import { useParams } from "react-router";

import { ClientProjectDetail } from "@/components/client-portal/ClientProjectDetail";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchOtherProject } from "@/services/projects/otherProjectsService";

// One other project of the client
export function ClientOtherProjectDetailPage() {
  const { projectId } = useParams();
  return (
    <ClientProjectDetail
      eyebrow="Other project"
      queryKey={QUERY_KEYS.OTHER_PROJECT(projectId)}
      fetchProject={() => fetchOtherProject(projectId)}
    />
  );
}
