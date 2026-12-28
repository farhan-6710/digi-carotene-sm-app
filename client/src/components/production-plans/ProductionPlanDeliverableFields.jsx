import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { formFieldClassName } from "@/constants/shared/formStyles";

const FIELDS = [
  { field: "reelsCount", label: "Reels" },
  { field: "imagesCount", label: "Images" },
  { field: "carouselsCount", label: "Carousels" },
];

// How many reels, images and carousels are planned, in the form of a production plan
export function ProductionPlanDeliverableFields({ form, onFieldChange, disabled }) {
  return (
    <ProjectFormGroup title="Deliverables" description="Enter how many of each the client gets from this shoot.">
      <div className="grid grid-cols-3 gap-3">
        {FIELDS.map(({ field, label }) => (
          <label key={field} className="block text-xs font-semibold text-muted-foreground">
            {label}
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={form[field]}
              onChange={(event) => onFieldChange(field, event.target.value)}
              className={formFieldClassName}
              disabled={disabled}
            />
          </label>
        ))}
      </div>
    </ProjectFormGroup>
  );
}
