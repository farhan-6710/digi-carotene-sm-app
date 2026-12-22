/**
 * Runs Pulse tool calls in the browser with the signed-in user's Supabase session.
 * Declarations live in supabase/functions/assistant/assistantTools.ts.
 */
import {
  getAdPerformance,
  listAds,
} from "@/services/assistant/assistantAdToolsService";
import {
  getAdsetPerformance,
  listAdsets,
} from "@/services/assistant/assistantAdsetToolsService";
import { getCampaignBenchmark } from "@/services/assistant/assistantBenchmarkToolService";
import {
  getCampaignPerformance,
  listCampaigns,
} from "@/services/assistant/assistantCampaignToolsService";
import { ORGANIC_TOOLS } from "@/services/assistant/assistantOrganicToolsService";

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
