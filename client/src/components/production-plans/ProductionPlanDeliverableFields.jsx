import { formFieldClassName } from "@/constants/shared/formStyles";

const FIELDS = [
  { field: "reelsCount", label: "Reels" },
  { field: "imagesCount", label: "Images" },
  { field: "carouselsCount", label: "Carousels" },
];

// How many reels, images and carousels a production plan has
export function ProductionPlanDeliverableFields({ form, onFieldChange, disabled }) {
  return (
    <div className="mt-2 border-t border-border/60 pt-4 sm:col-span-2">
      <h4 className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">Deliverables</h4>
      <div className="grid grid-cols-3 gap-3">
        {FIELDS.map(({ field, label }) => (
          <label key={field} className="block text-xs font-semibold text-muted-foreground">
            {label}
            <input
              type="number"
              min="0"
              value={form[field]}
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
