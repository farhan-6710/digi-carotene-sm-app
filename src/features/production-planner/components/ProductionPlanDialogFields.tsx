import { ProductionPlanDeliverableFields } from "@/features/production-planner/components/ProductionPlanDeliverableFields";
import { PlanSelectField } from "@/features/production-planner/components/PlanSelectField";
import { usePlanDialogOptions } from "@/features/production-planner/hooks/usePlanDialogOptions";
import type { ProductionPlanDialogFieldsProps } from "@/features/production-planner/types/planDialog";
import { DatePicker } from "@/shared/components/DatePicker";
import { formFieldClassName } from "@/shared/constants/formStyles";

export function ProductionPlanDialogFields({ values, onFieldChange, disabled }: ProductionPlanDialogFieldsProps) {
  const { clientOptions, isClientsLoading, teamMemberOptions, isTeamLoading } = usePlanDialogOptions();
  const team = { options: teamMemberOptions, isLoading: isTeamLoading, listTitle: "Team members", emptyMessage: "No team members found.", disabled };

  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      <div className="grid gap-4 sm:grid-cols-2">
        <PlanSelectField
          className="sm:col-span-2"
          label="Select a client *"
          value={values.clientId}
          onChange={(value) => onFieldChange("clientId", value)}
          options={clientOptions}
          isLoading={isClientsLoading}
          placeholder="Search and select client..."
          listTitle="Clients"
          emptyMessage="No clients found."
          disabled={disabled}
        />

        <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
          Plan Name *
          <input
            value={values.planName}
            onChange={(event) => onFieldChange("planName", event.target.value)}
            placeholder="e.g. August Reel Campaign"
            className={formFieldClassName}
            required
            disabled={disabled}
          />
        </label>

        <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
          Plan Description
          <textarea
            value={values.planDescription}
            onChange={(event) => onFieldChange("planDescription", event.target.value)}
            placeholder="Describe the objective or shoot outline..."
            className={formFieldClassName}
            rows={2}
            disabled={disabled}
          />
        </label>

        <PlanSelectField
          {...team}
          label="Manager *"
          value={values.managerId}
          onChange={(value) => onFieldChange("managerId", value)}
          placeholder="Select manager..."
        />
        <PlanSelectField
          {...team}
          label="Shoot Incharge *"
          value={values.shootInchargeId}
          onChange={(value) => onFieldChange("shootInchargeId", value)}
          placeholder="Select shoot incharge..."
        />

        <div className="sm:col-span-2">
          <DatePicker
            label="Shoot Date *"
            value={values.shootDate}
            onChange={(date) => onFieldChange("shootDate", date)}
            disabled={disabled}
          />
        </div>

        <ProductionPlanDeliverableFields values={values} onFieldChange={onFieldChange} disabled={disabled} />
      </div>
    </div>
  );
}
