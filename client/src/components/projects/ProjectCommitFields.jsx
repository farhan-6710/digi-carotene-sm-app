import { formFieldClassName } from "@/constants/shared/formStyles";
import { PROJECT_COMMIT_FIELDS } from "@/constants/projects/projectCommitments";

// How many posts of each type are promised
export function ProjectCommitFields({
  values,
  onFieldChange,
  disabled,
}) {
  return (
    <div className="border-t border-border/60 pt-4">
      <h4 className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
        Committed content
      </h4>
      <div className="grid grid-cols-2 gap-3">
        {PROJECT_COMMIT_FIELDS.map(({ field, label }) => (
          <label
            key={field}
            className="block text-xs font-semibold text-muted-foreground"
          >
            {label}
            <input
              type="number"
              min="0"
              step="1"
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
