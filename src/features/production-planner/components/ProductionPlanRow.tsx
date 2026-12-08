import { format } from "date-fns";

import {
  PRODUCTION_PLANNER_BULK_ROW_GRID_CLASS,
  PRODUCTION_PLANNER_ROW_GRID_CLASS,
} from "@/features/production-planner/constants/productionPlannerDirectory";
import { buildProductionPlanDetailPath } from "@/features/production-planner/constants/routes";
import type { ProductionPlanRowProps } from "@/features/production-planner/types/components";
import { formatPlanDeliverables } from "@/features/production-planner/utils/productionPlanFormUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { EmptyDash } from "@/shared/components/EmptyDash";
import { MobileColumnLabel } from "@/shared/components/MobileColumnLabel";
import { cn } from "@/shared/lib/utils";

export function ProductionPlanRow({
  plan,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEdit,
}: ProductionPlanRowProps) {
  const clientName = plan.clients?.client_name ?? "—";
  const shootDateFormatted = plan.shoot_date
    ? format(new Date(plan.shoot_date), "MMM d, yyyy")
    : "—";
  const deliverables = formatPlanDeliverables(plan);

  return (
    <DirectoryTableRow
      to={buildProductionPlanDetailPath(plan.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? PRODUCTION_PLANNER_BULK_ROW_GRID_CLASS
          : PRODUCTION_PLANNER_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <DirectoryBulkCheckbox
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
        {deliverables || <EmptyDash />}
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <DirectoryRowEditButton label="Edit plan" onClick={() => onEdit(plan)} />
        ) : null}
      </div>
    </DirectoryTableRow>
  );
}
