import { useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { EXECUTIVE_BENCHMARK_NEEDS_APPROVAL } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import { useAdsetLearningData } from "@/features/growth-and-analytics/hooks/learning/useAdsetLearningData";
import { useBenchmarkActions } from "@/features/growth-and-analytics/hooks/learning/useBenchmarkActions";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignLearningView } from "@/features/growth-and-analytics/types/learning";
import type { AdsetBenchmarkFormInput } from "@/features/growth-and-analytics/types/learningHooks";
import { buildCampaignLearningView } from "@/features/growth-and-analytics/utils/learning/buildCampaignLearningView";
import {
  approveAdsetBenchmark,
  dismissAdsetNewBestFlag,
  rejectAdsetBenchmark,
  saveAdsetBenchmark,
} from "@/services/growth/adsetBenchmarkMutationsService";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

export function useAdsetLearning(campaignId: string, adsetId: string) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const { teamRole, user } = useAuth();
  const [rangeDays, setRangeDays] = useState(7);
  const [chartKpi, setChartKpi] = useState<CampaignKpiKey | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const { raw, kpiConfig, benchmarks, isLoading, rawError, reload } = useAdsetLearningData(campaignId, adsetId);

  const view = useMemo((): CampaignLearningView | null => {
    if (!raw || !kpiConfig || !activeAccount) return null;
    if (raw.dailyRows.length === 0) return null;
    const resolvedChartKpi = chartKpi ?? kpiConfig.primaryKpi;
    return buildCampaignLearningView({
      campaignId: adsetId,
      campaignName: raw.adsetName,
      status: "Active",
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
    adsetId,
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
    approve: approveAdsetBenchmark,
    reject: rejectAdsetBenchmark,
    dismissNewBestFlag: dismissAdsetNewBestFlag,
  });

  const saveBenchmark = async (input: AdsetBenchmarkFormInput) => {
    if (!activeAccount || !accountId) return;
    await runSave(() =>
      saveAdsetBenchmark({
          ...input,
          adAccountId: accountId,
          campaignId,
          adsetId,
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
