import { expect, test } from "vitest";

import { ASSISTANT_TOPICS } from "@/constants/assistant/assistantTopics";
import { getAssistantTopic } from "@/utils/assistant/assistantTopic";

test("the smallest thing that is open decides what Pulse offers", () => {
  const open = { pathname: "/team-portal/ads/1", campaignId: "1" };
  expect(getAssistantTopic(open)).toBe(ASSISTANT_TOPICS.campaign);
  expect(getAssistantTopic({ ...open, adsetId: "2" })).toBe(ASSISTANT_TOPICS.adset);
  expect(getAssistantTopic({ ...open, adsetId: "2", adId: "3" })).toBe(ASSISTANT_TOPICS.ad);
  expect(getAssistantTopic({ pathname: "/team-portal/social-media/posts/4", postId: "4" })).toBe(ASSISTANT_TOPICS.post);
});

test("the lists have the same questions in both portals", () => {
  for (const [team, client, topic] of [
    ["/team-portal/social-media", "/client-portal/results", "social"],
    ["/team-portal/social-media/posts", "/client-portal/results/posts", "posts"],
    ["/team-portal/ads", "/client-portal/results/ads", "ads"],
  ]) {
    expect(getAssistantTopic({ pathname: team })).toBe(ASSISTANT_TOPICS[topic]);
    expect(getAssistantTopic({ pathname: client })).toBe(ASSISTANT_TOPICS[topic]);
  }
  expect(getAssistantTopic({ pathname: "/team-portal/reports/client-report" })).toBe(ASSISTANT_TOPICS.other);
});
