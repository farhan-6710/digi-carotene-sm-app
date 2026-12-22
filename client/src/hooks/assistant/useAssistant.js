import { useLocation, useParams, useSearchParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { useAssistantAsk } from "@/hooks/assistant/useAssistantAsk";
import { useAssistantState } from "@/hooks/assistant/useAssistantState";
import { resolveAssistantChatScope } from "@/utils/assistant/assistantChatScope";
import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/constants/growth/shared/growthUrlParams";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";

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
