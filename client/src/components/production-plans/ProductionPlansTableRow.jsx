import { ProductionPlanWaitsFor } from "@/components/production-plans/ProductionPlanWaitsFor";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { PRODUCTION_PLANS_TABLE } from "@/constants/production-plans/productionPlansTable";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { cn } from "@/lib/utils";
import { getTeamPlanAccess } from "@/utils/production-plans/productionPlanAccess";
import { getPlanProgress } from "@/utils/production-plans/productionPlanProgress";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanForm";
import { daysAwayText, formatShootDay } from "@/utils/production-plans/shootDay";

// One production plan in the list. A click opens its page. person: from usePlanPerson.
// Without onToggleSelect there is no check box, and without canSelect it can't be ticked
export function ProductionPlansTableRow({ plan, person, isSelected, canSelect, onToggleSelect }) {
  const access = getTeamPlanAccess(person, plan);

  return (
    <DataTableRow
      to={buildProductionPlanDetailPath(plan.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5",
        onToggleSelect ? PRODUCTION_PLANS_TABLE.bulkGridClass : PRODUCTION_PLANS_TABLE.gridClass,
      )}
    >
      {onToggleSelect ? (
        <RowCheckbox
          checked={isSelected}
          disabled={!canSelect}
          onCheckedChange={() => onToggleSelect(plan.id)}
          ariaLabel={`Select ${plan.plan_name}`}
        />
      ) : null}
      <div>
        <p className="font-semibold wrap-anywhere">{plan.plan_name}</p>
        <p className="text-xs font-normal text-muted-foreground">{plan.clients?.client_name}</p>
      </div>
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
        <StatusLabel {...getPlanProgress(plan.contents, access)} />
      </div>
      <div>
        <ProductionPlanWaitsFor contents={plan.contents} access={access} />
      </div>
      <div className="text-muted-foreground">{formatPlanDeliverables(plan) || <EmptyCell />}</div>
    </DataTableRow>
  );
}
