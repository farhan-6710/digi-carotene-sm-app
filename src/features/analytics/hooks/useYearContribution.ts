import { useMemo } from "react";

import { monthLabels } from "@/features/analytics/constants/sessionActivity";
import { buildContributionWeeks, buildMonthLabels } from "@/features/analytics/utils/contributionGrid";
import { countPostedByDay } from "@/features/analytics/utils/postActivityLevels";
import type { Post } from "@/features/posts-management/types/types";

/** Contribution grid for the current calendar year, from posted posts. */
export function useYearContribution(posts: Post[]) {
  return useMemo(() => {
    const today = new Date();
    const weeks = buildContributionWeeks(countPostedByDay(posts), today);
    return {
      year: today.getFullYear(),
      weeks,
      monthLabels: buildMonthLabels(weeks, monthLabels),
    };
  }, [posts]);
}
