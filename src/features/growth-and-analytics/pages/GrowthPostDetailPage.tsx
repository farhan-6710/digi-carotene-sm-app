import { useParams } from "react-router";

import { GrowthDetailPager } from "@/features/growth-and-analytics/components/detail/GrowthDetailPager";
import { GrowthPostProfileCard } from "@/features/growth-and-analytics/components/detail/GrowthPostProfileCard";
import { useGrowthPostDetailQuery } from "@/features/growth-and-analytics/hooks/content/useGrowthPostDetailQuery";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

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
