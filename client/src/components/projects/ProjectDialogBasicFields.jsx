import { formFieldClassName } from "@/constants/shared/formStyles";

export function ProjectDialogBasicFields({
  values,
  onFieldChange,
  disabled = false,
}) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Project name
      <input
        value={values.projectName}
        onChange={(event) => onFieldChange("projectName", event.target.value)}
        placeholder="e.g. Summer Campaign"
        className={formFieldClassName}
        disabled={disabled}
      />
    </label>
  );
}
