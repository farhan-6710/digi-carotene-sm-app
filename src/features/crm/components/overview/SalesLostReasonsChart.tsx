import { Link } from "react-router";

import { HorizontalBarChart } from "@/features/analytics/components/HorizontalBarChart";
import { UNSPECIFIED_LOST_REASON } from "@/features/analytics/constants/salesDashboard";
import type { SalesSectionProps } from "@/features/analytics/types/salesComponents";
import { buildSalesLeadsLink } from "@/features/analytics/utils/salesLeadLinks";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";

export function SalesLostReasonsChart({ metrics, scope }: SalesSectionProps) {
  const { picklistLabel } = useCrmConfig();
  const data = metrics.lostReasons.map((row) => ({
    label: row.reason === UNSPECIFIED_LOST_REASON ? "Not specified" : picklistLabel("lost_reason", row.reason),
    value: row.count,
  }));

  return (
    <HorizontalBarChart
      title="Lost reasons"
      description="Leads lost in the period, by reason."
      data={data}
      valueLabel="Leads"
      color="var(--destructive)"
      emptyMessage="No leads lost in this period."
      action={
        <Link
          to={buildSalesLeadsLink(scope, { stages: ["lost"], dateField: "moved" })}
          className="text-xs font-medium text-primary hover:underline"
        >
          View lost leads
        </Link>
      }
    />
  );
}
