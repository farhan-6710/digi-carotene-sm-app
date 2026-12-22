import { useMemo } from "react";
import { useParams } from "react-router";

import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { ProjectProfileCard } from "@/components/projects/ProjectProfileCard";
import { buildProjectPostStats } from "@/utils/projects/projectPostStatsUtils";
import { useSharedProjectQuery } from "@/hooks/share/useSharedProjectQuery";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function SharedProjectPage() {
  const { token = "" } = useParams();
  const { view, isLoading, error } = useSharedProjectQuery(token);
  const postStats = useMemo(
    () => buildProjectPostStats(view?.posts ?? []),
    [view?.posts],
  );

  if (isLoading) {
    return <DetailPageLoading />;
  }

  if (!view) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared project" />
        <ErrorBanner message={error ?? "This share link is invalid."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={view.project.project_name}
        description="View-only project details. Refresh the page to see the latest data."
      />
      {error ? <ErrorBanner message={error} /> : null}
      <ProjectProfileCard
        project={view.project}
        postStats={postStats}
        teamMembers={[]}
        hideClientLink
      />
      <ProjectPostsTable posts={view.posts} isLoading={false} />
    </PageContent>
  );
}
