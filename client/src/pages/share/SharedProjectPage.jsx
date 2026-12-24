import { useQuery } from "@tanstack/react-query";
import { FolderKanban } from "lucide-react";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { NextPost } from "@/components/projects/NextPost";
import { ProjectFacts } from "@/components/projects/ProjectFacts";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { SharedProjectDetailsCard } from "@/components/share/SharedProjectDetailsCard";
import { ShareLinkNotValid } from "@/components/share/ShareLinkNotValid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordNumbers } from "@/components/shared/RecordNumbers";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedProject } from "@/services/share/shareService";
import { nextPostsFirst } from "@/utils/projects/nextPostsFirst";
import { buildPostNumbers } from "@/utils/projects/projectNumbers";

// A social media project for a guest with a share link: how far its posts are and what is next, view only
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

  if (shared.isPending) return <DetailPageSkeleton hasPicture />;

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
    <PageContent className="space-y-5">
      <RecordHero
        picture={<RecordPicture icon={FolderKanban} />}
        eyebrow={project.clients?.client_name}
        title={project.project_name}
        facts={<ProjectFacts project={project} hasDueDate />}
        nextStep={<NextPost posts={posts} />}
      >
        <RecordNumbers numbers={buildPostNumbers(posts)} />
      </RecordHero>
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <RecordColumns side={<SharedProjectDetailsCard project={project} />}>
        <ProjectPostsTable posts={nextPostsFirst(posts)} />
      </RecordColumns>
    </PageContent>
  );
}
