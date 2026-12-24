import { useQuery } from "@tanstack/react-query";
import { FolderKanban } from "lucide-react";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { SharedProjectDetailsCard } from "@/components/share/SharedProjectDetailsCard";
import { ShareLinkNotValid } from "@/components/share/ShareLinkNotValid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedProject } from "@/services/share/shareService";
import { buildSharedPostCards } from "@/utils/share/sharedNumbers";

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
  usePageInfo(shared.data?.project.project_name ?? "Shared project");

  if (shared.isPending) return <DetailPageSkeleton hasFacts={false} hasPicture hasNumbers />;

  if (!shared.data && !error) return <ShareLinkNotValid />;
  if (!shared.data) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared project" />
        <ErrorBanner message={error} onRetry={reload} />
      </section>
    );
  }

  const { project, posts } = shared.data;

  return (
    <PageContent>
      <PageHeader
        picture={<RecordPicture icon={FolderKanban} />}
        heading={project.project_name}
        description="The social media posts of this project, and how far each one is. You can only read this page."
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <StatsCards cards={buildSharedPostCards(posts)} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <ProjectPostsTable posts={posts} />
        </div>
        <SharedProjectDetailsCard project={project} />
      </div>
    </PageContent>
  );
}
