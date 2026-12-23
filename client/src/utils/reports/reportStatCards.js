import { buildReportStatsFromSummaries } from "@/utils/reports/reportsUtils";

// The cards before a report is on the screen
const EMPTY_REPORT_STAT_CARDS = [
  { label: "Clients in range", value: "—", delta: "Select a date range", deltaLabel: "to view totals", trend: "positive" },
  { label: "Total posts", value: "—", delta: "—", deltaLabel: "in selected range", trend: "positive" },
  { label: "Posted", value: "—", delta: "—", deltaLabel: "completed posts", trend: "positive" },
  { label: "Scheduled", value: "—", delta: "—", deltaLabel: "upcoming posts", trend: "positive" },
];

// The number cards of a report. Without summaries there is no report: the cards show "—", never 0
export function buildReportStatCards(summaries, periodLabel) {
  if (!summaries) return EMPTY_REPORT_STAT_CARDS;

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
