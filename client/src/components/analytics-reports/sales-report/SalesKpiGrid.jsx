import { SalesKpiTile } from "@/components/analytics-reports/sales-report/SalesKpiTile";
import { FadeIn } from "@/components/shared/FadeIn";
import { SALES_KPI_GRID_CLASS, SPEED_TO_LEAD_TARGET_HOURS } from "@/constants/crm/salesOverview";
import {
  formatDays,
  formatDelta,
  formatHours,
  formatInr,
  formatPercent,
} from "@/utils/crm/salesFormatUtils";
import { buildSalesLeadsLink } from "@/utils/crm/salesLeadLinks";

// Period results: volume, conversion, value and speed
export function SalesKpiGrid({ metrics, scope }) {
  const { kpis } = metrics;
  const delta = formatDelta(kpis.newLeads, kpis.previousNewLeads);
  const wonLink = buildSalesLeadsLink(scope, { stages: ["won"], dateField: "moved" });
  const speed = kpis.speedToLeadHours;

  return (
    <FadeIn className={SALES_KPI_GRID_CLASS}>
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
      <SalesKpiTile
        label="Won value"
        value={formatInr(kpis.wonValue.monthly)}
        hint={kpis.wonValue.oneTime ? `Per month · ${formatInr(kpis.wonValue.oneTime)} one-time` : "Per month"}
        href={wonLink}
      />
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
    </FadeIn>
  );
}
