import { BenchmarkHistorySheet } from "@/components/growth/learning/BenchmarkHistorySheet";
import { LearningBenchmarkStrip } from "@/components/growth/learning/LearningBenchmarkStrip";
import { LearningKpiSection } from "@/components/growth/learning/LearningKpiSection";
import { LearningNotFound } from "@/components/growth/learning/LearningNotFound";
import { LearningStaleDataBanner } from "@/components/growth/learning/LearningStaleDataBanner";
import { SetBenchmarkDrawer } from "@/components/growth/learning/SetBenchmarkDrawer";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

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
}) {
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
