import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ShareLinkNotValid } from "@/components/share/ShareLinkNotValid";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchSharedProject } from "@/services/share/shareService";
import { buildPostCards } from "@/utils/projects/projectNumbers";

// A social media project for a guest with a share link: its details and posts, view only
export function SharedProjectPage() {
  const { token } = useParams();

  // Fetch the project with its posts
  const shared = useQuery({
    queryKey: QUERY_KEYS.SHARED_PROJECT(token),
    queryFn: () => fetchSharedProject(token),
  });
  const error = shared.error?.message;
  const reload = () => void shared.refetch();

  if (shared.isPending) return <DetailPageSkeleton />;

  if (!shared.data) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared project" />
        {error ? <ErrorBanner message={error} onRetry={reload} /> : <ShareLinkNotValid />}
      </section>
    );
  }

  const { project, posts } = shared.data;

  return (
    <PageContent>
      <PageHeader
        heading={project.project_name}
        description="View-only project details. Refresh the page to see the latest data."
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ProjectFacts project={project} />
      <StatsCards cards={buildPostCards(posts)} />
      <ProjectPostsTable posts={posts} />
    </PageContent>
  );
}
