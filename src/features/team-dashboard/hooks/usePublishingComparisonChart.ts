import { useCallback, useState } from "react";

import { getPostsAnalyticsMonthRange } from "@/features/analytics/utils/postsAnalyticsUtils";
import type { PublishingComparisonChart, PublishingMonthSelection } from "@/features/team-dashboard/types/types";
import { buildPublishingComparisonChart } from "@/features/team-dashboard/utils/publishingComparisonUtils";
import { fetchPostedPostsForMonth } from "@/services/posts/postsService";
import { useFetch } from "@/shared/hooks/useFetch";

function defaultSelections(): {
  primary: PublishingMonthSelection;
  compare: PublishingMonthSelection;
} {
  const range = getPostsAnalyticsMonthRange();
  return {
    primary: { year: range.currentYear, month: range.currentMonth },
    compare: { year: range.previousYear, month: range.previousMonth },
  };
}

export function usePublishingComparisonChart() {
  const defaults = defaultSelections();
  const [primary, setPrimary] = useState<PublishingMonthSelection>(
    defaults.primary,
  );
  const [compare, setCompare] = useState<PublishingMonthSelection>(
    defaults.compare,
  );

  const load = useCallback(async (): Promise<PublishingComparisonChart | null> => {
    const [primaryPosts, comparePosts] = await Promise.all([
      fetchPostedPostsForMonth(primary.year, primary.month),
      fetchPostedPostsForMonth(compare.year, compare.month),
    ]);
    return buildPublishingComparisonChart({
      currentYear: primary.year,
      currentMonth: primary.month,
      previousYear: compare.year,
      previousMonth: compare.month,
      currentMonthPosts: primaryPosts,
      previousMonthPosts: comparePosts,
    });
  }, [compare.month, compare.year, primary.month, primary.year]);
  const { data: chart, isLoading, error } = useFetch(load, null);

  return {
    primary,
    compare,
    setPrimary,
    setCompare,
    chart,
    isLoading,
    error,
  };
}
