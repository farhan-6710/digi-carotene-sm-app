import { ASSISTANT_TOPICS } from "@/constants/assistant/assistantTopics";
import { CLIENT_RESULTS_PATHS, TEAM_RESULTS_PATHS } from "@/constants/routes/socialMediaRoutes";

// What the open page is about, so that Pulse offers questions that fit
export function getAssistantTopic({ pathname, postId, campaignId, adsetId, adId }) {
  if (postId) return ASSISTANT_TOPICS.post;
  if (adId) return ASSISTANT_TOPICS.ad;
  if (adsetId) return ASSISTANT_TOPICS.adset;
  if (campaignId) return ASSISTANT_TOPICS.campaign;

  const isPage = (name) => [TEAM_RESULTS_PATHS[name], CLIENT_RESULTS_PATHS[name]].includes(pathname);
  if (isPage("adsPath")) return ASSISTANT_TOPICS.ads;
  if (isPage("postsPath")) return ASSISTANT_TOPICS.posts;
  if (isPage("overviewPath")) return ASSISTANT_TOPICS.social;
  return ASSISTANT_TOPICS.other;
}
