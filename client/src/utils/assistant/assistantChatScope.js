import { AD_ACCOUNT_PARAM, SOCIAL_ACCOUNT_PARAM } from "@/constants/results/shared/accountUrlParams";

// The name of the chat about what is open: a post, ad, ad set, campaign or account. The browser session keeps chats by it
export function getAssistantChatScope({ searchParams, postId, campaignId, adsetId, adId }) {
  const adAccountId = searchParams.get(AD_ACCOUNT_PARAM)?.trim();
  const organicAccountId = searchParams.get(SOCIAL_ACCOUNT_PARAM)?.trim();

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
