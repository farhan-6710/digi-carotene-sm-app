import { useMemo, useState } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { EXECUTIVE_BENCHMARK_NEEDS_APPROVAL } from "@/constants/growth/learning/campaignLearning";
import { useBenchmarkActions } from "@/hooks/growth/learning/useBenchmarkActions";
import { useLearningData } from "@/hooks/growth/learning/useLearningData";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { buildCampaignLearningView } from "@/utils/growth/learning/buildCampaignLearningView";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

const NO_BENCHMARKS = { active: null, pending: null };

/** The learning tab of a campaign, or of an ad set inside it (`entityId` is the ad set then). */
export function useLearning(level, campaignId, entityId) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const { teamRole, user } = useAuth();
  const [rangeDays, setRangeDays] = useState(7);
  const [pickedKpi, setChartKpi] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data, isLoading, error, reload } = useLearningData(level, campaignId, entityId);

  const chartKpi = pickedKpi ?? data?.kpiConfig.primaryKpi ?? "cost_per_result";
  const canApprove = isAdminOrManagerRole(teamRole);
  const userId = user?.id ?? null;

  const view = useMemo(() => {
    if (!data || !activeAccount) return null;
    const { source, kpiConfig, benchmarks } = data;
    return buildCampaignLearningView({
      campaignId: entityId,
      campaignName: source.name,
      status: source.status,
      objective: source.objective,
      account: activeAccount,
      dailyRows: source.dailyRows,
      kpiConfig,
      benchmark: benchmarks.active,
      pendingBenchmark: benchmarks.pending,
      rangeDays,
      chartKpi,
    });
  }, [data, activeAccount, entityId, rangeDays, chartKpi]);

  const { save, ...actions } = useBenchmarkActions({
    level,
    entityId,
    benchmarks: data?.benchmarks ?? NO_BENCHMARKS,
    reload,
    userId,
  });

  const saveBenchmark = async (input) => {
    if (!activeAccount || !accountId) return;
    const isSaved = await save({
      ...input,
      adAccountId: accountId,
      campaignId,
      platform: activeAccount.platform,
      currency: activeAccount.currency_code,
      requireApproval: EXECUTIVE_BENCHMARK_NEEDS_APPROVAL && !canApprove,
      createdBy: userId,
    });
    if (isSaved) setDrawerOpen(false);
  };

  return {
    view,
    isLoading,
    error,
    rangeDays,
    setRangeDays,
    chartKpi,
    setChartKpi,
    benchmark: {
      level,
      entityId,
      adAccountId: accountId ?? "",
      dailyRows: data?.source.dailyRows ?? [],
      canApprove,
      drawerOpen,
      setDrawerOpen,
      historyOpen,
      setHistoryOpen,
      saveBenchmark,
      ...actions,
    },
  };
}
