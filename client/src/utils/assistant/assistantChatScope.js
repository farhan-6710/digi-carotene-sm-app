import { GROWTH_AD_ACCOUNT_PARAM, GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";

// The name of the chat about what is open: a post, ad, ad set, campaign or account. The browser session keeps chats by it
export function resolveAssistantChatScope({ searchParams, postId, campaignId, adsetId, adId }) {
  const adAccountId = searchParams.get(GROWTH_AD_ACCOUNT_PARAM)?.trim();
  const organicAccountId = searchParams.get(GROWTH_ORGANIC_ACCOUNT_PARAM)?.trim();

  if (postId) return `organic:post:${postId}`;
  if (campaignId) {
    const campaign = `ad:${adAccountId || "-"}:campaign:${campaignId}`;
    if (adId) return `${campaign}:adset:${adsetId || "-"}:ad:${adId}`;
    return adsetId ? `${campaign}:adset:${adsetId}` : campaign;
  }
  if (adAccountId) return `ad:${adAccountId}`;
  if (organicAccountId) return `organic:${organicAccountId}`;
  return "general";
}
