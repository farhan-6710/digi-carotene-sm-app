import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// The description of a development or other project
export function ProjectDescriptionField({ value, onFieldChange, disabled }) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Description
      <textarea
        value={value}
        onChange={(event) => onFieldChange("description", event.target.value)}
        className={cn(formFieldClassName, "mt-2 min-h-20 resize-y")}
        placeholder="What is this project about?"
        disabled={disabled}
      />
    </label>
  );
}
