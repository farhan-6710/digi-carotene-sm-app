import { useParams } from "react-router";

import { BenchmarkHistorySheet } from "@/features/growth-and-analytics/components/learning/BenchmarkHistorySheet";
import { CampaignDetailTabs } from "@/features/growth-and-analytics/components/learning/CampaignDetailTabs";
import { LearningBenchmarkStrip } from "@/features/growth-and-analytics/components/learning/LearningBenchmarkStrip";
import { LearningKpiSection } from "@/features/growth-and-analytics/components/learning/LearningKpiSection";
import { LearningNotFound } from "@/features/growth-and-analytics/components/learning/LearningNotFound";
import { LearningStaleDataBanner } from "@/features/growth-and-analytics/components/learning/LearningStaleDataBanner";
import { SetBenchmarkDrawer } from "@/features/growth-and-analytics/components/learning/SetBenchmarkDrawer";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useCampaignLearning } from "@/features/growth-and-analytics/hooks/learning/useCampaignLearning";
import { useAccountRefetch } from "@/features/growth-and-analytics/hooks/shared/useAccountRefetch";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

export function GrowthCampaignLearningPage() {
  const { campaignId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { campaignAnalyticsPath } = useGrowthPaths();
  const { refetchAd, modalProps } = useAccountRefetch();
  const learning = useCampaignLearning(campaignId);

  const backPath = accountId
    ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${accountId}`
    : campaignAnalyticsPath;

  if (learning.isLoading) {
    return (
      <DetailPageLoading
        backButton={
          <BackLinkButton to={backPath} label="Back to campaigns" />
        }
      />
    );
  }

  if (!learning.view) {
    return (
      <LearningNotFound
        backButton={<BackLinkButton to={backPath} label="Back to campaigns" />}
        message={learning.error ?? "Campaign not found."}
      />
    );
  }

  const view = learning.view;

  return (
    <PageContent>
      <PageHeader
        heading={view.campaignName}
        description={`${view.clientName} · ${view.platform === "google_ads" ? "Google Ads" : "Meta"} · ${view.status}`}
        actions={
          <BackLinkButton to={backPath} label="Back" />
        }
      />

      <CampaignDetailTabs
        campaignId={campaignId}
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
        canApprove={learning.canApprove}
        onEdit={() => learning.setDrawerOpen(true)}
        onHistory={() => learning.setHistoryOpen(true)}
        onApprove={learning.approvePending}
        onReject={learning.rejectPending}
        onDismissNewBest={learning.dismissNewBest}
      />

      <LearningKpiSection
        view={view}
        rangeDays={learning.rangeDays}
        onRangeDaysChange={learning.setRangeDays}
        chartKpi={learning.chartKpi}
        onChartKpiChange={learning.setChartKpi}
      />

      <SetBenchmarkDrawer
        open={learning.drawerOpen}
        onOpenChange={learning.setDrawerOpen}
        view={view}
        dailyRows={learning.dailyRows}
        onSave={learning.saveBenchmark}
      />

      <BenchmarkHistorySheet
        open={learning.historyOpen}
        onOpenChange={learning.setHistoryOpen}
        adAccountId={accountId}
        entityId={campaignId}
        scope="campaign"
      />
    </PageContent>
  );
}
