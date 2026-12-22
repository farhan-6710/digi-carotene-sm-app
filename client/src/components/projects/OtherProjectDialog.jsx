import { SimpleProjectDialog } from "@/components/projects/SimpleProjectDialog";
import { ActiveStatusSwitchField } from "@/components/shared/ActiveStatusSwitchField";

export function OtherProjectDialog(props) {
  const { values, onFieldChange, isEditing, isSaving = false } = props;

  return (
    <SimpleProjectDialog
      {...props}
      onFieldChange={onFieldChange}
      kindLabel="Other Project"
      description="Link a client, assign a manager, and set start / ETA dates."
      namePlaceholder="e.g. Brand Photoshoot Pack"
      statusField={
        isEditing ? (
          <ActiveStatusSwitchField
            entityLabel="project"
            checked={values.isActive}
            onCheckedChange={(isActive) => onFieldChange("isActive", isActive)}
            disabled={isSaving}
          />
        ) : null
      }
    />
  );
}
