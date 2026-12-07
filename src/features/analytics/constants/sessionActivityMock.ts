import { monthLabels } from "@/features/analytics/constants/sessionActivity";
import { buildContributionWeeks, buildMonthLabels } from "@/features/analytics/utils/contributionGrid";
import { buildDailyContributionCounts } from "@/features/analytics/utils/mockContributionCounts";

export { CONTRIBUTION_YEAR } from "@/features/analytics/constants/contributionYear";

/** Sample data shown by the Analytics contribution graph (D10: still mock). */
const dailyContributionCounts = buildDailyContributionCounts();
export const contributionWeeks = buildContributionWeeks(dailyContributionCounts);
export const contributionMonthLabels = buildMonthLabels(contributionWeeks, monthLabels);
