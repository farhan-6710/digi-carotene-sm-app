import { useMemo } from "react";

import { monthLabels } from "@/constants/analytics/sessionActivity";
import { buildContributionWeeks, buildMonthLabels } from "@/utils/analytics/contributionGrid";
import { countPostedByDay } from "@/utils/analytics/postActivityLevels";

/** Contribution grid for the current calendar year, from posted posts. */
export function useYearContribution(posts) {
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
