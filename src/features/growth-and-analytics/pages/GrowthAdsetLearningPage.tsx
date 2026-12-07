import { useParams } from "react-router";

import { AdsetDetailTabs } from "@/features/growth-and-analytics/components/learning/AdsetDetailTabs";
import { BenchmarkHistorySheet } from "@/features/growth-and-analytics/components/learning/BenchmarkHistorySheet";
import { LearningBenchmarkStrip } from "@/features/growth-and-analytics/components/learning/LearningBenchmarkStrip";
import { LearningKpiSection } from "@/features/growth-and-analytics/components/learning/LearningKpiSection";
import { LearningNotFound } from "@/features/growth-and-analytics/components/learning/LearningNotFound";
import { LearningStaleDataBanner } from "@/features/growth-and-analytics/components/learning/LearningStaleDataBanner";
import { SetBenchmarkDrawer } from "@/features/growth-and-analytics/components/learning/SetBenchmarkDrawer";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { useAdsetLearning } from "@/features/growth-and-analytics/hooks/learning/useAdsetLearning";
import { useAccountRefetch } from "@/features/growth-and-analytics/hooks/shared/useAccountRefetch";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

export function GrowthAdsetLearningPage() {
  const { campaignId = "", adsetId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { buildAdsetDetailPath } = useGrowthPaths();
  const { refetchAd, modalProps } = useAccountRefetch();
  const learning = useAdsetLearning(campaignId, adsetId);
  const platform = activeAccount?.platform ?? "meta_ads";
  const entityLabel = platform === "google_ads" ? "ad group" : "ad set";

  const backPath = buildAdsetDetailPath(campaignId, adsetId, accountId);

  if (learning.isLoading) {
    return (
      <DetailPageLoading
        backButton={
          <BackLinkButton to={backPath} label={`Back to ${entityLabel}`} />
        }
      />
    );
  }

  if (!learning.view) {
    return (
      <LearningNotFound
        backButton={<BackLinkButton to={backPath} label={`Back to ${entityLabel}`} />}
        message={learning.error ?? `No daily metrics for this ${entityLabel} yet.`}
      />
    );
  }

  const view = learning.view;

  return (
    <PageContent>
      <PageHeader
        heading={view.campaignName}
        description={`${view.clientName} · ${view.platform === "google_ads" ? "Google Ads" : "Meta"} · Learning`}
        actions={
          <BackLinkButton to={backPath} label="Back" />
        }
      />

      <AdsetDetailTabs
        campaignId={campaignId}
        adsetId={adsetId}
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
        entityId={adsetId}
        scope="adset"
      />
    </PageContent>
  );
}
