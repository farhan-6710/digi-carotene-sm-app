import { Link } from "react-router";

import { ChartCard } from "@/components/shared/ChartCard";
import { SALES_FUNNEL_STAGES } from "@/constants/crm/salesOverview";
import { buildSalesLeadsLink } from "@/utils/crm/salesLeadLinks";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";

// Leads created in the period that reached each step, with % drop from the step before
export function SalesFunnelCard({ metrics, scope }) {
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
          <li key={step.stage} className="grid grid-cols-[6rem_1fr_auto] items-center gap-2 sm:grid-cols-[6.5rem_1fr_auto] sm:gap-3 text-sm">
            <span className="wrap-anywhere text-muted-foreground sm:truncate">{stageLabel(step.stage)}</span>
            <div className="h-6 overflow-hidden rounded-md bg-track">
              <div
                className="h-full rounded-md bg-(--chart-1)"
                style={{ width: `${top ? Math.max((step.count / top) * 100, step.count ? 2 : 0) : 0}%` }}
              />
            </div>
            <span className="flex w-16 items-baseline justify-end gap-1.5 sm:w-24 sm:gap-2">
              <Link
                // The first step counts every lead of the period, lost ones too, so its list has no stage
                to={buildSalesLeadsLink(scope, { stages: index === 0 ? [] : SALES_FUNNEL_STAGES.slice(index), dateField: "created" })}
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
