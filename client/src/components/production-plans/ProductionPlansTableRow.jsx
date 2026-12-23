import { format } from "date-fns";

import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { MobileColumnLabel } from "@/components/production-plans/MobileColumnLabel";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { RowEditButton } from "@/components/shared/RowEditButton";
import { PRODUCTION_PLANS_TABLE } from "@/constants/production-plans/productionPlansTable";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { cn } from "@/lib/utils";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";

// One production plan in the list. A click opens its page
export function ProductionPlansTableRow({ plan, canEdit, canDelete, selected, onToggleSelect, onEditPlan }) {
  return (
    <DataTableRow
      to={buildProductionPlanDetailPath(plan.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete ? PRODUCTION_PLANS_TABLE.bulkGridClass : PRODUCTION_PLANS_TABLE.gridClass,
      )}
    >
      {canDelete ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(plan.id)}
          ariaLabel={`Select ${plan.plan_name}`}
        />
      ) : null}
      <div className="min-w-0 text-sm font-medium text-foreground">
        <MobileColumnLabel label="Plan" />
        <span className="truncate">{plan.plan_name}</span>
      </div>

      <div className="text-sm text-muted-foreground">
        <MobileColumnLabel label="Client" />
        {plan.clients?.client_name ?? "—"}
      </div>

      <div className="text-sm text-muted-foreground">
        <MobileColumnLabel label="Shoot date" />
        {plan.shoot_date ? format(new Date(plan.shoot_date), "MMM d, yyyy") : "—"}
      </div>

      <div className="text-sm text-muted-foreground">
        <MobileColumnLabel label="Deliverables" />
        {formatPlanDeliverables(plan) || <EmptyCell />}
      </div>

      <div className="flex justify-end">
        {canEdit ? <RowEditButton label="Edit plan" onClick={() => onEditPlan(plan)} /> : null}
      </div>
    </DataTableRow>
  );
}
