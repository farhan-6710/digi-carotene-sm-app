import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";

import { useCallback } from "react";

import { useFetch } from "@/shared/hooks/useFetch";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import {
  buildFacebookOrganicAnalytics,
  type FacebookOrganicAnalytics,
} from "@/features/growth-and-analytics/utils/content/facebookOrganicMetrics";
import {
  getMetaInsightChunksForSpan,
  resolveGrowthMetaSpan,
} from "@/features/growth-and-analytics/utils/meta/metaInsightChunks";
import {
  fetchFacebookDashboardInsights,
  fetchFacebookPosts,
} from "@/services/growth/metaFacebookService";

const EMPTY: FacebookOrganicAnalytics = {
  dailyRows: [],
  posts: [],
  contentRows: [],
  interactionTotals: {
    likes: 0,
    comments: 0,
    saves: 0,
    shares: 0,
    reposts: 0,
    views: 0,
  },
  pageImpressions: 0,
  pageEngagements: 0,
  fanAdds: 0,
};

export function useFacebookOrganicAnalytics(
  account: OrganicAccount | undefined,
  range: GrowthDateRange,
) {
  const pageId = account?.accountId ?? "";
  const enabled = Boolean(account && account.platform === "facebook" && pageId);

  const load = useCallback(async (): Promise<FacebookOrganicAnalytics> => {
    if (!enabled || !account) return EMPTY;

    const span = resolveGrowthMetaSpan(range);
    const chunks = getMetaInsightChunksForSpan(span.from, span.to);

    const insightBatches = await Promise.all(
      chunks.map((chunk) =>
        fetchFacebookDashboardInsights(pageId, chunk),
      ),
    );
    const insights = insightBatches.flat();
    const fbPosts = await fetchFacebookPosts(pageId);

    return buildFacebookOrganicAnalytics({
      account,
      range: { from: span.from, to: span.to },
      insights,
      fbPosts,
    });
  }, [account, enabled, pageId, range]);

  const { data, isLoading, error } = useFetch(
    load,
    EMPTY,
  );

  return {
    analytics: enabled ? data : EMPTY,
    isLoading: enabled ? isLoading : false,
    error: enabled ? error : null,
  };
}
