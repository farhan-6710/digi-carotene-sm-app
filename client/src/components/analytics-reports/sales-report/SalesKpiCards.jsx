import { CalendarRange, Percent, Timer, Trophy, UserPlus, Wallet } from "lucide-react";

import { StatsCards } from "@/components/shared/StatsCards";
import { SPEED_TO_LEAD_TARGET_HOURS } from "@/constants/analytics-reports/sales-report/salesReport";
import {
  formatDays,
  formatDelta,
  formatHours,
  formatPercent,
} from "@/utils/analytics-reports/sales-report/salesFormats";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";
import { formatInr } from "@/utils/leads/leadFormats";

// The results of the period: leads, wins, value and speed. A click opens the list of these leads
export function SalesKpiCards({ metrics, scope }) {
  const { kpis } = metrics;
  const delta = formatDelta(kpis.newLeads, kpis.previousNewLeads);
  const createdLink = buildSalesLeadsLink(scope, { createdInPeriod: true });
  const wonLink = buildSalesLeadsLink(scope, { becameInPeriod: ["won"] });
  const speed = kpis.speedToLeadHours;
  const isFast = speed !== null && speed < SPEED_TO_LEAD_TARGET_HOURS;

  const cards = [
    {
      id: "new",
      icon: UserPlus,
      label: "New leads",
      value: kpis.newLeads,
      change: delta?.text ? { text: delta.text, isGood: delta.up } : null,
      description: delta?.note ?? "Created in the period",
      href: createdLink,
    },
    { id: "won", icon: Trophy, label: "Won", value: kpis.won, description: "Moved to Won in the period", href: wonLink },
    {
      id: "win-rate",
      icon: Percent,
      label: "Win rate",
      value: formatPercent(kpis.winRate),
      description: `${kpis.won} won, ${kpis.lost} lost`,
      href: buildSalesLeadsLink(scope, { becameInPeriod: ["won", "lost"] }),
    },
    {
      id: "won-value",
      icon: Wallet,
      label: "Won value",
      value: formatInr(kpis.wonValue.monthly),
      description: kpis.wonValue.oneTime ? `Per month, and ${formatInr(kpis.wonValue.oneTime)} one-time` : "Per month",
      href: wonLink,
    },
    {
      id: "speed",
      icon: Timer,
      label: "Lead response time",
      value: formatHours(speed),
      change: speed === null ? null : { text: isFast ? "On target" : "Too slow", isGood: isFast },
      description: `Typical time to first contact. Aim for under ${SPEED_TO_LEAD_TARGET_HOURS} h`,
      href: createdLink,
    },
    {
      id: "cycle",
      icon: CalendarRange,
      label: "Sales cycle",
      value: formatDays(kpis.salesCycleDays),
      description: "Typical time from new lead to won",
      href: wonLink,
    },
  ];

  return <StatsCards cards={cards} />;
}
