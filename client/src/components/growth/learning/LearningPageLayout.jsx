import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { BenchmarkCard } from "@/components/growth/learning/BenchmarkCard";
import { BenchmarkHistorySheet } from "@/components/growth/learning/BenchmarkHistorySheet";
import { LearningKpiSection } from "@/components/growth/learning/LearningKpiSection";
import { LearningNotFound } from "@/components/growth/learning/LearningNotFound";
import { SetBenchmarkDrawer } from "@/components/growth/learning/SetBenchmarkDrawer";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { buildCampaignLearningView } from "@/utils/growth/learning/buildCampaignLearningView";
import { loadLearning } from "@/utils/growth/learning/loadLearning";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The learning tab of a campaign, ad set or ad. `level` says which, and the item is that campaign, ad set or ad
export function LearningPageLayout({ level, itemId, tabs, backPath, backLabel, notFoundMessage }) {
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const { refetchAd, modalProps } = useAccountRefetch();
  const { teamRole } = useAuth();
  const [rangeDays, setRangeDays] = useState(7);
  const [pickedKpi, setPickedKpi] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Fetch the days, the KPI settings and the benchmarks
  const query = useQuery({
    queryKey: QUERY_KEYS.LEARNING(accountId, level, itemId),
    queryFn: () => loadLearning(level, activeAccount, itemId),
    enabled: Boolean(activeAccount),
  });
  const learning = query.data;
  const chartKpi = pickedKpi ?? learning?.kpi_config.primary_kpi;
  const view = useMemo(
    () => (learning && activeAccount ? buildCampaignLearningView({ learning, account: activeAccount, rangeDays, chartKpi }) : null),
    [learning, activeAccount, rangeDays, chartKpi],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();
  const backLink = <BackLinkButton to={backPath} label={backLabel} />;

  if (accounts.isLoading || (accountId && query.isPending)) return <DetailPageLoading backButton={backLink} />;
  if (!view) {
    return <LearningNotFound backButton={backLink} message={error ?? notFoundMessage} onRetry={error ? retry : undefined} />;
  }

  const item = { adAccountId: accountId, level, itemId };
  const hasBenchmarks = level !== "ad";
  const platform = view.platform === "google_ads" ? "Google Ads" : "Meta";
  const detail = { campaign: view.status, adset: "Learning" }[level];
  return (
    <PageContent>
      <PageHeader
        heading={view.name}
        description={[view.clientName, platform, detail].filter((part) => part !== undefined).join(" · ")}
        actions={<BackLinkButton to={backPath} label="Back" />}
      />
      {tabs}
      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      <GrowthStaleDataBanner
        lastSyncedAt={view.lastSyncedAt}
        isStale={view.isStale}
        onRefetch={() => void refetchAd(activeAccount)}
        refetchDisabled={modalProps.open}
      />
      <GrowthRefetchModal {...modalProps} />
      <BenchmarkCard
        view={view}
        {...item}
        canApprove={isAdminOrManagerRole(teamRole)}
        onEdit={hasBenchmarks ? () => setIsFormOpen(true) : undefined}
        onHistory={() => setIsHistoryOpen(true)}
      />
      <LearningKpiSection
        view={view}
        rangeDays={rangeDays}
        onRangeDaysChange={setRangeDays}
        chartKpi={chartKpi}
        onChartKpiChange={setPickedKpi}
      />
      {hasBenchmarks ? (
        <>
          <SetBenchmarkDrawer open={isFormOpen} onOpenChange={setIsFormOpen} view={view} days={learning.days} {...item} />
          <BenchmarkHistorySheet open={isHistoryOpen} onOpenChange={setIsHistoryOpen} {...item} />
        </>
      ) : null}
    </PageContent>
  );
}
