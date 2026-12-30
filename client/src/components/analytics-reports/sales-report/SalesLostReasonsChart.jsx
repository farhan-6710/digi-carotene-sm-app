import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import { UNSPECIFIED_LOST_REASON } from "@/constants/analytics-reports/sales-report/salesReport";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";

// Why leads were lost in the period, as bars
export function SalesLostReasonsChart({ metrics, scope }) {
  const { picklistLabel } = useCrmConfig();
  const data = metrics.lostReasons.map((row) => ({
    label: row.reason === UNSPECIFIED_LOST_REASON ? "Not specified" : picklistLabel("lost_reason", row.reason),
    value: row.count,
  }));

  return (
    <HorizontalBarChart
      title="Lost reasons"
      description="See why you lost leads in this period."
      data={data}
      valueLabel="Leads"
      color="var(--destructive)"
      emptyMessage="No leads lost in this period."
      action={
        <DashboardCardLink to={buildSalesLeadsLink(scope, { stages: ["lost"], becameInPeriod: ["lost"] })}>
          Lost leads
        </DashboardCardLink>
      }
    />
  );
}
