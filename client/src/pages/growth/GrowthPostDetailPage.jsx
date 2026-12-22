import { useParams } from "react-router";

import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { GrowthPostProfileCard } from "@/components/growth/detail/GrowthPostProfileCard";
import { useGrowthPostDetailQuery } from "@/hooks/growth/content/useGrowthPostDetailQuery";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

function GrowthPostDetailBackButton() {
  const { contentPerformancePath } = useGrowthPaths();

  return (
    <BackLinkButton to={contentPerformancePath} label="Back to content performance" />
  );
}

export function GrowthPostDetailPage() {
  const { buildPostDetailPath } = useGrowthPaths();
  const { postId = "" } = useParams();
  const { view, isLoading, error } = useGrowthPostDetailQuery(postId);

  if (isLoading) {
    return <DetailPageLoading backButton={<GrowthPostDetailBackButton />} />;
  }

  if (!view) {
    return (
      <section className="space-y-4">
        <PageHeader
          actions={
            <div className="flex w-full items-center justify-between gap-4">
              <GrowthPostDetailBackButton />
              <GrowthDetailPager entity="post" previousHref={null} nextHref={null} />
            </div>
          }
        />
        <ErrorBanner message={error ?? "Post not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        actions={
          <div className="flex w-full items-center justify-between gap-4">
            <GrowthPostDetailBackButton />
            <GrowthDetailPager
              entity="post"
              previousHref={view.previousPostId ? buildPostDetailPath(view.previousPostId) : null}
              nextHref={view.nextPostId ? buildPostDetailPath(view.nextPostId) : null}
            />
          </div>
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <GrowthPostProfileCard view={view} />
    </PageContent>
  );
}
