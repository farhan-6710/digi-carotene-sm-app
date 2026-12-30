import { BENCHMARK_DEFAULT_MIN_RESULTS } from "@/constants/results/learning/learning";
import { fetchAdLearning, fetchAdsetLearning, fetchCampaignLearning } from "@/services/results/learningService";
import { defaultKpisForCampaign } from "@/utils/results/learning/defaultCampaignKpis";

const FETCH_LEARNING = {
  campaign: fetchCampaignLearning,
  adset: fetchAdsetLearning,
  ad: fetchAdLearning,
};

// Load a learning tab. `level` is "campaign", "adset" or "ad". Null when there is nothing to show.
// The KPI settings are the ones that fit the platform and the goal. Only an ad opens without days
export async function loadLearning(level, account, itemId) {
  const learning = await FETCH_LEARNING[level](account.id, itemId);
  if (!learning) return null;

  if (level !== "ad" && learning.days.length === 0) return null;

  const defaults = defaultKpisForCampaign(account.platform, learning.objective);
  const kpi_config = { ...defaults, min_results: BENCHMARK_DEFAULT_MIN_RESULTS, last_goal_change_at: null };
  return { ...learning, kpi_config };
}
