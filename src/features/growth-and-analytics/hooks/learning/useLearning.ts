import { useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { EXECUTIVE_BENCHMARK_NEEDS_APPROVAL } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import { useBenchmarkActions } from "@/features/growth-and-analytics/hooks/learning/useBenchmarkActions";
import { useLearningData } from "@/features/growth-and-analytics/hooks/learning/useLearningData";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { CampaignKpiKey, LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import type {
  BenchmarkControls,
  BenchmarkFormInput,
  LearningState,
} from "@/features/growth-and-analytics/types/learningHooks";
import { buildCampaignLearningView } from "@/features/growth-and-analytics/utils/learning/buildCampaignLearningView";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

const NO_BENCHMARKS = { active: null, pending: null };

/** The learning tab of a campaign, or of an ad set inside it (`entityId` is the ad set then). */
export function useLearning(
  level: LearningLevel,
  campaignId: string,
  entityId: string,
): LearningState & { benchmark: BenchmarkControls } {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const { teamRole, user } = useAuth();
  const [rangeDays, setRangeDays] = useState(7);
  const [pickedKpi, setChartKpi] = useState<CampaignKpiKey | null>(null);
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

  const saveBenchmark = async (input: BenchmarkFormInput) => {
    if (!activeAccount || !accountId) return;
    const isSaved = await save({
      ...input,
      adAccountId: accountId,
      campaignId,
      platform: activeAccount.platform,
      currency: activeAccount.currencyCode,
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
