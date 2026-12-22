import { format } from "date-fns";

import {
  PRODUCTION_PLANNER_BULK_ROW_GRID_CLASS,
  PRODUCTION_PLANNER_ROW_GRID_CLASS,
} from "@/constants/production-plans/productionPlannerDirectory";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanFormUtils";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { RowEditButton } from "@/components/shared/RowEditButton";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { MobileColumnLabel } from "@/components/shared/MobileColumnLabel";
import { cn } from "@/lib/utils";

export function ProductionPlanRow({
  plan,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEdit,
}) {
  const clientName = plan.clients?.client_name ?? "—";
  const shootDateFormatted = plan.shoot_date
    ? format(new Date(plan.shoot_date), "MMM d, yyyy")
    : "—";
  const deliverables = formatPlanDeliverables(plan);

  return (
    <DataTableRow
      to={buildProductionPlanDetailPath(plan.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? PRODUCTION_PLANNER_BULK_ROW_GRID_CLASS
          : PRODUCTION_PLANNER_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(plan.id)}
          ariaLabel={`Select ${plan.plan_name}`}
        />
      ) : null}
      <div className="min-w-0 text-sm font-medium text-foreground">
        <MobileColumnLabel label="PLAN" />
        <span className="truncate">{plan.plan_name}</span>
      </div>

      <div className="text-sm text-muted-foreground">
        <MobileColumnLabel label="CLIENT" />
        {clientName}
      </div>

      <div className="text-sm text-muted-foreground">
        <MobileColumnLabel label="SHOOT DATE" />
        {shootDateFormatted}
      </div>

      <div className="text-sm text-muted-foreground">
        <MobileColumnLabel label="DELIVERABLES" />
        {deliverables || <EmptyCell />}
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <RowEditButton label="Edit plan" onClick={() => onEdit(plan)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}
