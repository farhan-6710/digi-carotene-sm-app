import { useQuery } from "@tanstack/react-query";
import { Clapperboard } from "lucide-react";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanDetailsCard } from "@/components/production-plans/ProductionPlanDetailsCard";
import { SharedContents } from "@/components/share/SharedContents";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ShareLinkNotValid } from "@/components/share/ShareLinkNotValid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedPlan } from "@/services/share/shareService";
import { getShootText } from "@/utils/production-plans/shootDay";
import { buildSharedContentCards } from "@/utils/share/sharedNumbers";

// A production plan for a guest with a share link: its facts, numbers and contents, view only
export function SharedProductionPlanPage() {
  const { token } = useParams();

  // Fetch the plan with its contents
  const shared = useQuery({
    queryKey: QUERY_KEYS.SHARED_PLAN(token),
    queryFn: () => fetchSharedPlan(token),
  });
  const error = shared.error?.message;
  const reload = () => void shared.refetch();
  usePageInfo(shared.data?.plan.plan_name ?? "Shared production plan");

  if (shared.isPending) return <DetailPageSkeleton hasFacts={false} hasPicture hasNumbers />;

  if (!shared.data && !error) return <ShareLinkNotValid />;
  if (!shared.data) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared production plan" />
        <ErrorBanner message={error} onRetry={reload} />
      </section>
    );
  }

  const { plan, contents } = shared.data;

  return (
    <PageContent>
      <PageHeader
        picture={<RecordPicture icon={Clapperboard} />}
        heading={plan.plan_name}
        description={`${getShootText(plan)}. You see what we want to shoot and how far each content is, and can only read it.`}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <StatsCards cards={buildSharedContentCards(contents)} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <SharedContents plan={plan} contents={contents} />
        </div>
        <ProductionPlanDetailsCard plan={plan} />
      </div>
    </PageContent>
  );
}
