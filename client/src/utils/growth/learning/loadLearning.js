import { BENCHMARK_DEFAULT_MIN_RESULTS } from "@/constants/growth/learning/campaignLearning";
import {
  createKpiSettings,
  fetchAdLearning,
  fetchAdsetLearning,
  fetchCampaignLearning,
} from "@/services/growth/learningService";
import { defaultKpisForCampaign } from "@/utils/growth/learning/defaultCampaignKpis";

const FETCH_LEARNING = {
  campaign: fetchCampaignLearning,
  adset: fetchAdsetLearning,
  ad: fetchAdLearning,
};

// Load a learning tab. `level` is "campaign", "adset" or "ad". Null when there is nothing to show.
// The first visit of a campaign or ad set saves its KPI settings. An ad always uses the defaults, unsaved
export async function loadLearning(level, account, itemId) {
  const learning = await FETCH_LEARNING[level](account.id, itemId);
  if (!learning) return null;

  const defaults = defaultKpisForCampaign(account.platform, learning.objective);
  if (level === "ad") {
    const kpi_config = { ...defaults, min_results: BENCHMARK_DEFAULT_MIN_RESULTS, last_goal_change_at: null };
    return { ...learning, kpi_config };
  }

  if (learning.days.length === 0) return null;
  if (learning.kpi_config) return learning;
  const kpi_config = await createKpiSettings({ ad_account_id: account.id, level, item_id: itemId, ...defaults });
  return { ...learning, kpi_config };
}
