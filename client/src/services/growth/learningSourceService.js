import { fetchAdsetDays, fetchCampaignDays } from "@/services/growth/adDaysService";
import { fetchAdset } from "@/services/growth/adNumbersService";

async function fetchAdsetSource(adAccountId, adsetId) {
  const [dailyRows, page] = await Promise.all([
    fetchAdsetDays(adAccountId, adsetId),
    fetchAdset(adAccountId, adsetId),
  ]);
  return {
    dailyRows,
    name: page?.adset.adset_name ?? dailyRows[0]?.adset_name ?? "Ad set",
    status: "Active",
    objective: page?.adset.performance_goal ?? null,
  };
}

/** Daily metrics plus the name, status and goal shown on the learning tab. */
export async function fetchLearningSource(level, adAccountId, entityId) {
  if (level === "adset") return fetchAdsetSource(adAccountId, entityId);

  const dailyRows = await fetchCampaignDays(adAccountId, entityId);
  const latest = dailyRows[0];
  return {
    dailyRows,
    name: latest?.campaign_name ?? "",
    status: latest?.status ?? "Active",
    objective: latest?.objective ?? null,
  };
}
