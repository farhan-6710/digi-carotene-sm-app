import { formFieldClassName } from "@/constants/shared/formStyles";

// The name of a project
export function ProjectNameField({ value, onFieldChange, placeholder, disabled }) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Project name
      <input
        value={value}
        onChange={(event) => onFieldChange("projectName", event.target.value)}
        placeholder={placeholder}
        className={formFieldClassName}
        disabled={disabled}
      />
    </label>
  );
}
