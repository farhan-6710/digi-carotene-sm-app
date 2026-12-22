import { toErrorAnswer } from "../lib/handleErrors";
import { getAdPerformance, getAdsetPerformance, listAds, listAdsets } from "./adTools";
import { getCampaignBenchmark, getCampaignPerformance, listCampaigns } from "./campaignTools";
import { getOrganicAccountOverview, getOrganicPostPerformance, listOrganicAccounts } from "./organicTools";

// What Gemini may ask for, by the names in paidToolTexts and organicToolTexts. They only read
const TOOLS = {
  list_campaigns: listCampaigns,
  get_campaign_performance: getCampaignPerformance,
  get_campaign_benchmark: getCampaignBenchmark,
  list_adsets: listAdsets,
  get_adset_performance: getAdsetPerformance,
  list_ads: listAds,
  get_ad_performance: getAdPerformance,
  list_organic_accounts: listOrganicAccounts,
  get_organic_account_overview: getOrganicAccountOverview,
  get_organic_post_performance: getOrganicPostPerformance,
};

// Runs one tool for the signed-in user. A tool that fails tells Gemini why, and the chat goes on
export async function runTool(caller, name, args) {
  if (!Object.hasOwn(TOOLS, name)) return { error: `Unknown tool: ${name}` };
  try {
    return await TOOLS[name](caller, args ?? {});
  } catch (error) {
    const [, text] = toErrorAnswer(error);
    return { error: text };
  }
}
