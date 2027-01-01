import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";

const FIELDS = [
  { field: "reelsCount", label: "Reels" },
  { field: "imagesCount", label: "Images" },
  { field: "carouselsCount", label: "Carousels" },
];

// How many reels, images and carousels are planned, in the form of a production plan
export function ProductionPlanDeliverableFields({ form, onFieldChange, disabled }) {
  return (
    <ProjectFormGroup title="Deliverables" description="Enter how many of each the client gets from this shoot.">
      <div className="grid grid-cols-3 gap-section">
        {FIELDS.map(({ field, label }) => (
          <label key={field} className={FIELD_LABEL_CLASS}>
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
