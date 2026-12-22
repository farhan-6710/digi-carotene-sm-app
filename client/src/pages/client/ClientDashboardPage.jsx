import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { ClientSocialLinks } from "@/components/client-portal/ClientSocialLinks";
import { ClientUpcomingPosts } from "@/components/client-portal/ClientUpcomingPosts";
import { PageLayout } from "@/components/layout/PageLayout";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { CLIENT_POSTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useClientStatCards } from "@/hooks/client-portal/useClientStatCards";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { fetchPostsForClientId } from "@/services/posts/postsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";

const DESCRIPTION = "Overview of your content schedule, projects, production plans, and social profiles.";

// The first page of the client portal: numbers, upcoming posts and social profiles.
// Each part loads and fails on its own
export function ClientDashboardPage() {
  const { clientId, clientQuery, problem } = useOwnClient();
  const stats = useClientStatCards(clientId);

  // Fetch the posts, and the social media projects with their social links
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsForClientId(clientId),
    enabled: Boolean(clientId),
  });
  const smProjects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });

  if (problem) return <PageLayout heading="Your brand" description={DESCRIPTION} error={problem} />;

  return (
    <PageLayout
      heading={clientQuery.data?.client_name ?? "Your brand"}
      description={DESCRIPTION}
      error={clientQuery.error?.message}
      onRetry={() => void clientQuery.refetch()}
    >
      {stats.error ? <ErrorBanner message={stats.error} onRetry={stats.reload} /> : null}
      <StatsCards cards={stats.cards} isLoading={stats.isLoading} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <PageHeader
            heading="Upcoming posts"
            actions={
              <Link to={CLIENT_POSTS_PATH} className="text-xs font-semibold text-primary hover:underline">
                View all
              </Link>
            }
          />
          {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}
          {posts.isLoadingError ? null : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <ClientUpcomingPosts posts={posts.data ?? []} isLoading={posts.isPending} />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <PageHeader heading="Social profiles" />
          {smProjects.error ? (
            <ErrorBanner message={smProjects.error.message} onRetry={() => void smProjects.refetch()} />
          ) : null}
          {smProjects.isLoadingError ? null : (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              {smProjects.isPending ? <RowsSkeleton rows={2} /> : <ClientSocialLinks projects={smProjects.data} />}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
