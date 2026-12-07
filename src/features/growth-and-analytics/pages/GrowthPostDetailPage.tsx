import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { GrowthPostProfileCard } from "../components/detail/GrowthPostProfileCard";
import { useGrowthPaths } from "../hooks/shared/useGrowthPaths";
import { useGrowthPostDetailQuery } from "../hooks/content/useGrowthPostDetailQuery";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/ui/button";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

function GrowthPostDetailBackButton() {
  const { contentPerformancePath } = useGrowthPaths();

  return (
    <BackLinkButton to={contentPerformancePath} label="Back to content performance" />
  );
}

function GrowthPostPager({
  previousPostId,
  nextPostId,
}: {
  previousPostId: string | null;
  nextPostId: string | null;
}) {
  const { buildPostDetailPath } = useGrowthPaths();

  return (
    <div className="flex items-center gap-2">
      {previousPostId ? (
        <BackLinkButton to={buildPostDetailPath(previousPostId)} label="Prev post" />
      ) : (
        <Button variant="outline" className="rounded-full" disabled>
          <ArrowLeft className="mr-2 size-4" />
          Prev post
        </Button>
      )}
      {nextPostId ? (
        <Button asChild variant="outline" className="rounded-full">
          <Link to={buildPostDetailPath(nextPostId)}>
            Next post
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" className="rounded-full" disabled>
          Next post
          <ArrowRight className="ml-2 size-4" />
        </Button>
      )}
    </div>
  );
}

export function GrowthPostDetailPage() {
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
              <GrowthPostPager previousPostId={null} nextPostId={null} />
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
            <GrowthPostPager
              previousPostId={view.previousPostId}
              nextPostId={view.nextPostId}
            />
          </div>
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <GrowthPostProfileCard view={view} />
    </PageContent>
  );
}
