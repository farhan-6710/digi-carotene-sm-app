import { useLocation, useParams, useSearchParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useAssistantAsk } from "@/features/growth-and-analytics/assistant/hooks/useAssistantAsk";
import { useAssistantState } from "@/features/growth-and-analytics/assistant/hooks/useAssistantState";
import type { AssistantStatus } from "@/features/growth-and-analytics/assistant/types/components";
import { resolveAssistantChatScope } from "@/features/growth-and-analytics/assistant/utils/assistantChatScope";
import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { BRAND } from "@/shared/constants/brand";

export type { AssistantStatus };

export function useAssistant() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const {
    campaignId = "",
    adsetId = "",
    adId = "",
    postId = "",
  } = useParams();
  const { basePath } = useGrowthPaths();
  const adAccountId = searchParams.get(GROWTH_AD_ACCOUNT_PARAM) ?? "";
  const organicAccountId =
    searchParams.get(GROWTH_ORGANIC_ACCOUNT_PARAM) ?? "";
  const chatScope = resolveAssistantChatScope({
    searchParams,
    campaignId,
    adsetId,
    adId,
    postId,
  });

  const state = useAssistantState(chatScope);
  const { messages, status, streamingId, error, statusDetail, setSheetOpen, reset } = state;
  const displayName = user?.email?.split("@")[0] ?? "";

  const ask = useAssistantAsk({
    state,
    user,
    basePath,
    getContext: () => ({
      brandName: BRAND.name,
      assistantName: BRAND.assistant.name,
      userName: displayName,
      today: new Date().toDateString(),
      currentPath: pathname,
      adAccountId,
      organicAccountId,
      campaignId,
      adsetId,
      adId,
      postId,
    }),
  });

  return {
    messages,
    status,
    statusDetail,
    streamingId,
    error,
    ask,
    reset,
    displayName,
    setSheetOpen,
  };
}
