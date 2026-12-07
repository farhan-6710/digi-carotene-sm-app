import { Link } from "react-router";

import { ChartCard } from "@/features/analytics/components/ChartCard";
import { SALES_FUNNEL_STAGES } from "@/features/analytics/constants/salesDashboard";
import type { SalesSectionProps } from "@/features/analytics/types/salesComponents";
import { buildSalesLeadsLink } from "@/features/analytics/utils/salesLeadLinks";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";

/** Leads created in the period that reached each step, with % drop from the step before. */
export function SalesFunnelCard({ metrics, scope }: SalesSectionProps) {
  const { stageLabel } = useCrmConfig();
  const top = metrics.funnel[0]?.count ?? 0;

  return (
    <ChartCard
      title="Funnel"
      description="Leads created in the period that ever reached each stage."
      isEmpty={top === 0}
      emptyMessage="No leads created in this period."
    >
      <ol className="space-y-2.5">
        {metrics.funnel.map((step, index) => (
          <li key={step.stage} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-sm">
            <span className="truncate text-muted-foreground">{stageLabel(step.stage)}</span>
            <div className="h-6 overflow-hidden rounded-md bg-muted">
              <div
                className="h-full rounded-md bg-primary/80"
                style={{ width: `${top ? Math.max((step.count / top) * 100, step.count ? 2 : 0) : 0}%` }}
              />
            </div>
            <span className="flex w-24 items-baseline justify-end gap-2">
              <Link
                to={buildSalesLeadsLink(scope, { stages: SALES_FUNNEL_STAGES.slice(index), dateField: "created" })}
                className="font-semibold text-foreground hover:text-primary hover:underline"
              >
                {step.count}
              </Link>
              <span className="text-xs text-muted-foreground">
                {step.dropPct === null ? "" : `−${Math.round(step.dropPct)}%`}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </ChartCard>
  );
}
