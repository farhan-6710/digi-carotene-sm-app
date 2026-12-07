import { EMPTY_REPORT_STAT_CARDS } from "@/features/reports/constants/reportStatCards";
import type { ClientReportSummary, ReportStatCard } from "@/features/reports/types/types";
import { buildReportStatsFromSummaries } from "@/features/reports/utils/reportsUtils";

export function buildReportStatCards(
  summaries: ClientReportSummary[],
  hasGenerated: boolean,
  periodLabel: string,
): ReportStatCard[] {
  if (!hasGenerated) {
    return EMPTY_REPORT_STAT_CARDS;
  }

  const totals = buildReportStatsFromSummaries(summaries);

  return [
    {
      label: "Clients in range",
      value: String(totals.clients),
      delta: periodLabel,
      deltaLabel: "selected period",
      trend: "positive",
    },
    {
      label: "Total posts",
      value: String(totals.totalPosts),
      delta: `${totals.posted} posted`,
      deltaLabel: "in this report",
      trend: "positive",
    },
    {
      label: "Posted",
      value: String(totals.posted),
      delta: `${totals.inProgress} in progress`,
      deltaLabel: "remaining",
      trend: totals.posted >= totals.inProgress ? "positive" : "negative",
    },
    {
      label: "Scheduled",
      value: String(totals.scheduled),
      delta: `${totals.totalPosts} total`,
      deltaLabel: "posts tracked",
      trend: "positive",
    },
  ];
}
