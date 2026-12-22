/**
 * Runs Pulse tool calls in the browser with the signed-in user's Supabase session.
 * Declarations live in supabase/functions/assistant/assistantTools.ts.
 */
import {
  getAdPerformance,
  listAds,
} from "@/services/growth/assistantAdToolsService";
import {
  getAdsetPerformance,
  listAdsets,
} from "@/services/growth/assistantAdsetToolsService";
import { getCampaignBenchmark } from "@/services/growth/assistantBenchmarkToolService";
import {
  getCampaignPerformance,
  listCampaigns,
} from "@/services/growth/assistantCampaignToolsService";
import { ORGANIC_TOOLS } from "@/services/growth/assistantOrganicToolsService";

const TOOLS = {
  list_campaigns: listCampaigns,
  get_campaign_performance: getCampaignPerformance,
  list_adsets: listAdsets,
  get_adset_performance: getAdsetPerformance,
  list_ads: listAds,
  get_ad_performance: getAdPerformance,
  get_campaign_benchmark: getCampaignBenchmark,
  ...ORGANIC_TOOLS,
};

export async function runAssistantTool(userId, name, args, basePath) {
  const tool = TOOLS[name];
  if (!tool) return { error: `Unknown tool: ${name}` };
  try {
    return await tool(userId, args ?? {}, { basePath });
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Tool failed.",
    };
  }
}
