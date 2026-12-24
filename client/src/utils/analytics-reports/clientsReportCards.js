import { CalendarClock, CircleCheck, FileText, Users } from "lucide-react";

import { buildReportStatsFromSummaries } from "@/utils/analytics-reports/clientsReportSummaries";

// The number cards of a report. Without summaries there is no report: the cards show "—", never 0
export function buildReportStatCards(summaries, periodLabel) {
  const totals = summaries ? buildReportStatsFromSummaries(summaries) : null;

  return [
    {
      id: "clients",
      icon: Users,
      label: "Clients in range",
      value: totals?.clients ?? "—",
      description: totals ? periodLabel : "Select a date range",
    },
    {
      id: "total",
      icon: FileText,
      label: "Total posts",
      value: totals?.totalPosts ?? "—",
      description: "In this report",
    },
    {
      id: "posted",
      icon: CircleCheck,
      label: "Posted",
      value: totals?.posted ?? "—",
      description: totals ? `${totals.inProgress} still in progress` : "Completed posts",
    },
    {
      id: "scheduled",
      icon: CalendarClock,
      label: "Scheduled",
      value: totals?.scheduled ?? "—",
      description: "Upcoming posts",
    },
  ];
}
