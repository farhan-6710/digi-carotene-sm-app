import type { ReportStatCard } from "@/features/reports/types/types";

export const EMPTY_REPORT_STAT_CARDS: ReportStatCard[] = [
  {
    label: "Clients in range",
    value: "—",
    delta: "Select a date range",
    deltaLabel: "to view totals",
    trend: "positive",
  },
  {
    label: "Total posts",
    value: "—",
    delta: "—",
    deltaLabel: "in selected range",
    trend: "positive",
  },
  {
    label: "Posted",
    value: "—",
    delta: "—",
    deltaLabel: "completed posts",
    trend: "positive",
  },
  {
    label: "Scheduled",
    value: "—",
    delta: "—",
    deltaLabel: "upcoming posts",
    trend: "positive",
  },
];
