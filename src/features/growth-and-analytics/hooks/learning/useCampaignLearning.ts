import { useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { EXECUTIVE_BENCHMARK_NEEDS_APPROVAL } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import { useBenchmarkActions } from "@/features/growth-and-analytics/hooks/learning/useBenchmarkActions";
import { useCampaignLearningData } from "@/features/growth-and-analytics/hooks/learning/useCampaignLearningData";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignLearningView } from "@/features/growth-and-analytics/types/learning";
import type { CampaignBenchmarkFormInput } from "@/features/growth-and-analytics/types/learningHooks";
import { buildCampaignLearningView } from "@/features/growth-and-analytics/utils/learning/buildCampaignLearningView";
import {
  approveCampaignBenchmark,
  dismissNewBestFlag,
  rejectCampaignBenchmark,
  saveCampaignBenchmark,
} from "@/services/growth/campaignBenchmarkMutationsService";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

export function useCampaignLearning(campaignId: string) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const { teamRole, user } = useAuth();
  const [rangeDays, setRangeDays] = useState(7);
  const [chartKpi, setChartKpi] = useState<CampaignKpiKey | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const { raw, kpiConfig, benchmarks, isLoading, rawError, reload } = useCampaignLearningData(campaignId);

  const view = useMemo((): CampaignLearningView | null => {
    if (!raw || !kpiConfig || !activeAccount) return null;
    const resolvedChartKpi = chartKpi ?? kpiConfig.primaryKpi;
    return buildCampaignLearningView({
      campaignId,
      campaignName: raw.campaignName,
      status: raw.status,
      objective: raw.objective,
      account: activeAccount,
      dailyRows: raw.dailyRows,
      kpiConfig,
      benchmark: benchmarks.active,
      pendingBenchmark: benchmarks.pending,
      rangeDays,
      chartKpi: resolvedChartKpi,
    });
  }, [
    raw,
    kpiConfig,
    activeAccount,
    campaignId,
    benchmarks,
    rangeDays,
    chartKpi,
  ]);

  const canApprove = isAdminOrManagerRole(teamRole);
  const requireApproval =
    EXECUTIVE_BENCHMARK_NEEDS_APPROVAL && !isAdminOrManagerRole(teamRole);
  const { runSave, approvePending, rejectPending, dismissNewBest } = useBenchmarkActions({
    benchmarks,
    reload,
    requireApproval,
    closeDrawer: () => setDrawerOpen(false),
    approvedBy: user?.id ?? null,
    approve: approveCampaignBenchmark,
    reject: rejectCampaignBenchmark,
    dismissNewBestFlag: dismissNewBestFlag,
  });

  const saveBenchmark = async (input: CampaignBenchmarkFormInput) => {
    if (!activeAccount || !accountId) return;
    await runSave(() =>
      saveCampaignBenchmark({
          ...input,
          adAccountId: accountId,
          campaignId,
          platform: activeAccount.platform,
          currency: activeAccount.currencyCode,
          requireApproval,
          createdBy: user?.id ?? null,
      }),
    );
  };

  return {
    view,
    dailyRows: raw?.dailyRows ?? [],
    isLoading,
    error: rawError,
    rangeDays,
    setRangeDays,
    chartKpi: chartKpi ?? kpiConfig?.primaryKpi ?? "cost_per_result",
    setChartKpi,
    drawerOpen,
    setDrawerOpen,
    historyOpen,
    setHistoryOpen,
    canApprove,
    requireApproval,
    saveBenchmark,
    approvePending,
    rejectPending,
    dismissNewBest,
    reload,
  };
}
