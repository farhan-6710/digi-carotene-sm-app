import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { SharedProject } from "@/components/share/SharedProject";
import { ShareLayout } from "@/components/share/ShareLayout";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedProject } from "@/services/share/shareService";

// A social media project for a guest with a share link
export function SharedProjectPage() {
  const { token } = useParams();

  // Fetch the project with its posts and the organisation that shares it
  const shared = useQuery({
    queryKey: QUERY_KEYS.SHARED_PROJECT(token),
    queryFn: () => fetchSharedProject(token),
  });
  usePageInfo(shared.data?.project.project_name ?? "Shared project", { siteName: shared.data?.organisation?.organisation_name ?? "" });

  return (
    <ShareLayout shared={shared} heading="Shared project">
      {shared.data ? (
        <SharedProject
          project={shared.data.project}
          posts={shared.data.posts}
          error={shared.error?.message}
          onRetry={() => void shared.refetch()}
        />
      ) : null}
    </ShareLayout>
  );
}
