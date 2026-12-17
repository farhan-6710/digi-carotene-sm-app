import type { ReactNode } from "react";

import { BenchmarkHistorySheet } from "@/features/growth-and-analytics/components/learning/BenchmarkHistorySheet";
import { LearningBenchmarkStrip } from "@/features/growth-and-analytics/components/learning/LearningBenchmarkStrip";
import { LearningKpiSection } from "@/features/growth-and-analytics/components/learning/LearningKpiSection";
import { LearningNotFound } from "@/features/growth-and-analytics/components/learning/LearningNotFound";
import { LearningStaleDataBanner } from "@/features/growth-and-analytics/components/learning/LearningStaleDataBanner";
import { SetBenchmarkDrawer } from "@/features/growth-and-analytics/components/learning/SetBenchmarkDrawer";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { useAccountRefetch } from "@/features/growth-and-analytics/hooks/shared/useAccountRefetch";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { BenchmarkControls, LearningState } from "@/features/growth-and-analytics/types/learningHooks";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

type LearningPageLayoutProps = {
  learning: LearningState;
  /** Left out for an ad, which has no saved benchmark. */
  benchmark?: BenchmarkControls;
  tabs: ReactNode;
  backPath: string;
  /** Back link text while loading or when nothing is found. */
  backLabel: string;
  notFoundMessage: string;
  /** Last part of the description, such as the status. */
  detail?: string;
};

const ignore = () => undefined;

/** The learning tab of a campaign, ad set or ad. */
export function LearningPageLayout({
  learning,
  benchmark,
  tabs,
  backPath,
  backLabel,
  notFoundMessage,
  detail,
}: LearningPageLayoutProps) {
  const { activeAccount } = useGrowthSelectedAdAccount();
  const { refetchAd, modalProps } = useAccountRefetch();
  const { view } = learning;
  const backLink = <BackLinkButton to={backPath} label={backLabel} />;

  if (learning.isLoading) return <DetailPageLoading backButton={backLink} />;
  if (!view) return <LearningNotFound backButton={backLink} message={learning.error ?? notFoundMessage} />;

  const platform = view.platform === "google_ads" ? "Google Ads" : "Meta";
  return (
    <PageContent>
      <PageHeader
        heading={view.campaignName}
        description={[view.clientName, platform, detail].filter((part) => part !== undefined).join(" · ")}
        actions={<BackLinkButton to={backPath} label="Back" />}
      />
      {tabs}
      <LearningStaleDataBanner
        lastSyncedAt={view.lastSyncedAt}
        isStale={view.isStale}
        onRefetch={activeAccount ? () => void refetchAd(activeAccount) : undefined}
        refetchDisabled={modalProps.open}
      />
      <GrowthRefetchModal {...modalProps} />
      <LearningBenchmarkStrip
        view={view}
        canApprove={benchmark?.canApprove ?? false}
        onEdit={benchmark ? () => benchmark.setDrawerOpen(true) : undefined}
        onHistory={benchmark ? () => benchmark.setHistoryOpen(true) : undefined}
        onApprove={benchmark?.approvePending ?? ignore}
        onReject={benchmark?.rejectPending ?? ignore}
        onDismissNewBest={benchmark?.dismissNewBest ?? ignore}
      />
      <LearningKpiSection
        view={view}
        rangeDays={learning.rangeDays}
        onRangeDaysChange={learning.setRangeDays}
        chartKpi={learning.chartKpi}
        onChartKpiChange={learning.setChartKpi}
      />
      {benchmark ? (
        <>
          <SetBenchmarkDrawer
            open={benchmark.drawerOpen}
            onOpenChange={benchmark.setDrawerOpen}
            view={view}
            dailyRows={benchmark.dailyRows}
            onSave={benchmark.saveBenchmark}
          />
          <BenchmarkHistorySheet
            open={benchmark.historyOpen}
            onOpenChange={benchmark.setHistoryOpen}
            adAccountId={benchmark.adAccountId}
            entityId={benchmark.entityId}
            level={benchmark.level}
          />
        </>
      ) : null}
    </PageContent>
  );
}
