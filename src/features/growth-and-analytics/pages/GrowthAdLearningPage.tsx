import { useParams } from "react-router";

import { AdDetailTabs } from "@/features/growth-and-analytics/components/learning/AdDetailTabs";
import { LearningBenchmarkStrip } from "@/features/growth-and-analytics/components/learning/LearningBenchmarkStrip";
import { LearningKpiSection } from "@/features/growth-and-analytics/components/learning/LearningKpiSection";
import { LearningNotFound } from "@/features/growth-and-analytics/components/learning/LearningNotFound";
import { LearningStaleDataBanner } from "@/features/growth-and-analytics/components/learning/LearningStaleDataBanner";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { useAdLearning } from "@/features/growth-and-analytics/hooks/learning/useAdLearning";
import { useAccountRefetch } from "@/features/growth-and-analytics/hooks/shared/useAccountRefetch";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

export function GrowthAdLearningPage() {
  const { campaignId = "", adsetId = "", adId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { buildAdDetailPath } = useGrowthPaths();
  const { refetchAd, modalProps } = useAccountRefetch();
  const learning = useAdLearning(adsetId, adId);
  const backPath = buildAdDetailPath(campaignId, adsetId, adId, accountId);

  if (learning.isLoading) {
    return (
      <DetailPageLoading
        backButton={
          <BackLinkButton to={backPath} label="Back" />
        }
      />
    );
  }

  if (!learning.view) {
    return (
      <LearningNotFound
        backButton={<BackLinkButton to={backPath} label="Back" />}
        message={learning.error ?? "Ad not found."}
      />
    );
  }

  const view = learning.view;

  return (
    <PageContent>
      <PageHeader
        heading={view.campaignName}
        description={`${view.clientName} · ${view.platform === "google_ads" ? "Google Ads" : "Meta"}`}
        actions={
          <BackLinkButton to={backPath} label="Back" />
        }
      />

      <AdDetailTabs
        campaignId={campaignId}
        adsetId={adsetId}
        adId={adId}
        adAccountId={accountId}
        active="learning"
      />

      <LearningStaleDataBanner
        lastSyncedAt={view.lastSyncedAt}
        isStale={view.isStale}
        onRefetch={
          activeAccount ? () => void refetchAd(activeAccount) : undefined
        }
        refetchDisabled={modalProps.open}
      />

      <GrowthRefetchModal {...modalProps} />

      {learning.error ? <ErrorBanner message={learning.error} /> : null}

      <LearningBenchmarkStrip
        view={view}
        canApprove={false}
        onApprove={() => undefined}
        onReject={() => undefined}
        onDismissNewBest={() => undefined}
      />

      <LearningKpiSection
        view={view}
        rangeDays={learning.rangeDays}
        onRangeDaysChange={learning.setRangeDays}
        chartKpi={learning.chartKpi}
        onChartKpiChange={learning.setChartKpi}
      />
    </PageContent>
  );
}
