/**
 * Runs Pulse tool calls in the browser with the signed-in user's Supabase session.
 * Declarations live in supabase/functions/assistant/assistantTools.ts.
 */
import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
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
import type { AssistantToolArgs, AssistantToolResult } from "@/shared/types/assistant";

const TOOLS: Record<string, AssistantTool> = {
  list_campaigns: listCampaigns,
  get_campaign_performance: getCampaignPerformance,
  list_adsets: listAdsets,
  get_adset_performance: getAdsetPerformance,
  list_ads: listAds,
  get_ad_performance: getAdPerformance,
  get_campaign_benchmark: getCampaignBenchmark,
  ...ORGANIC_TOOLS,
};

export async function runAssistantTool(
  userId: string,
  name: string,
  args: AssistantToolArgs | undefined,
  basePath: string,
): Promise<AssistantToolResult> {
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
