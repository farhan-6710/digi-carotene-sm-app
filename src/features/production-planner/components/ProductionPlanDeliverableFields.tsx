import { PLAN_DELIVERABLE_FIELDS } from "@/features/production-planner/constants/productionPlannerDirectory";
import type { ProductionPlanDialogFieldsProps } from "@/features/production-planner/types/planDialog";
import { formFieldClassName } from "@/shared/constants/formStyles";

export function ProductionPlanDeliverableFields({ values, onFieldChange, disabled }: ProductionPlanDialogFieldsProps) {
  return (
    <div className="mt-2 border-t border-border/60 pt-4 sm:col-span-2">
      <h4 className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">Deliverables</h4>
      <div className="grid grid-cols-3 gap-3">
        {PLAN_DELIVERABLE_FIELDS.map(({ field, label }) => (
          <label key={field} className="block text-xs font-semibold text-muted-foreground">
            {label}
            <input
              type="number"
              min="0"
              value={values[field]}
              onChange={(event) => onFieldChange(field, event.target.value)}
              className={formFieldClassName}
              disabled={disabled}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
