import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { CLIENT_PRODUCTION_PLANS_TABLE } from "@/constants/client-portal/clientTables";
import { buildClientProductionPlanDetailPath } from "@/constants/routes/clientPortalRoutes";
import { cn } from "@/lib/utils";
import { countToApprove } from "@/utils/client-portal/clientPlans";
import { CLIENT_PLAN_ACCESS } from "@/utils/production-plans/productionPlanAccess";
import { getPlanProgress } from "@/utils/production-plans/productionPlanProgress";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanForm";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";

// One plan: when the shoot is, how far it is and what the client still has to approve. A click opens it
function ClientProductionPlansTableRow({ plan }) {
  const toApprove = countToApprove(plan);

  return (
    <DataTableRow
      to={buildClientProductionPlanDetailPath(plan.id)}
      className={cn("grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5", CLIENT_PRODUCTION_PLANS_TABLE.gridClass)}
    >
      <p className="font-semibold wrap-anywhere">{plan.plan_name}</p>
      <div>
        {plan.shoot_date ? (
          <>
            <p>{formatShootDay(plan.shoot_date)}</p>
            <p className="text-xs text-muted-foreground">{daysAwayText(plan.shoot_date)}</p>
          </>
        ) : (
          <EmptyCell />
        )}
      </div>
      <div>
        <StatusLabel {...getPlanProgress(plan.contents, CLIENT_PLAN_ACCESS)} />
      </div>
      <p className={toApprove ? "font-semibold text-attention-text" : "text-muted-foreground"}>
        {toApprove ? `${toApprove} to approve` : "Nothing"}
      </p>
      <div className="text-muted-foreground">{formatPlanDeliverables(plan) || <EmptyCell />}</div>
    </DataTableRow>
  );
}

// The production plans of the client
export function ClientProductionPlansTable({ plans, isLoading, emptyPicture, emptyMessage, filters }) {
  return (
    <DataTable
      title="Plans"
      count={isLoading ? undefined : plans.length}
      gridClass={CLIENT_PRODUCTION_PLANS_TABLE.gridClass}
      columns={CLIENT_PRODUCTION_PLANS_TABLE.columns}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={plans.length === 0}
      actions={filters}
    >
      {plans.map((plan) => (
        <ClientProductionPlansTableRow key={plan.id} plan={plan} />
      ))}
    </DataTable>
  );
}
