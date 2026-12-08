import { SalesKpiTile } from "@/features/analytics/components/sales/SalesKpiTile";
import { SPEED_TO_LEAD_TARGET_HOURS } from "@/features/analytics/constants/salesDashboard";
import type { SalesSectionProps } from "@/features/analytics/types/salesComponents";
import {
  formatDays,
  formatDelta,
  formatHours,
  formatInr,
  formatPercent,
} from "@/features/analytics/utils/salesFormatUtils";
import { buildSalesLeadsLink } from "@/features/analytics/utils/salesLeadLinks";

export function SalesKpiGrid({ metrics, scope }: SalesSectionProps) {
  const { kpis } = metrics;
  const delta = formatDelta(kpis.newLeads, kpis.previousNewLeads);
  const wonLink = buildSalesLeadsLink(scope, { stages: ["won"], dateField: "moved" });
  const speed = kpis.speedToLeadHours;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
      <SalesKpiTile
        label="New leads"
        value={String(kpis.newLeads)}
        hint={delta?.text ?? "Created in period"}
        tone={delta ? (delta.up ? "good" : "bad") : "default"}
        href={buildSalesLeadsLink(scope, { dateField: "created" })}
      />
      <SalesKpiTile label="Won" value={String(kpis.won)} hint="Moved to Won in period" href={wonLink} />
      <SalesKpiTile
        label="Win rate"
        value={formatPercent(kpis.winRate)}
        hint={`${kpis.won} won · ${kpis.lost} lost`}
        href={buildSalesLeadsLink(scope, { stages: ["won", "lost"], dateField: "moved" })}
      />
      <SalesKpiTile label="Won value" value={formatInr(kpis.wonValue)} hint="Per month" href={wonLink} />
      <SalesKpiTile
        label="Speed to lead"
        value={formatHours(speed)}
        hint={`Median · target < ${SPEED_TO_LEAD_TARGET_HOURS} h`}
        tone={speed === null ? "default" : speed < SPEED_TO_LEAD_TARGET_HOURS ? "good" : "bad"}
        href={buildSalesLeadsLink(scope, { dateField: "created" })}
      />
      <SalesKpiTile
        label="Sales cycle"
        value={formatDays(kpis.salesCycleDays)}
        hint="Median, created → won"
        href={wonLink}
      />
    </div>
  );
}
