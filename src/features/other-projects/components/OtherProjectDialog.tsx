import type { OtherProjectDialogProps } from "@/features/other-projects/types/components";
import { SimpleProjectDialog } from "@/features/sm-projects/components/SimpleProjectDialog";
import type { SimpleProjectFieldChange } from "@/features/sm-projects/types/simpleProjectDialog";
import { ActiveStatusSwitchField } from "@/shared/components/ActiveStatusSwitchField";

export function OtherProjectDialog(props: OtherProjectDialogProps) {
  const { values, onFieldChange, isEditing, isSaving = false } = props;

  return (
    <SimpleProjectDialog
      {...props}
      onFieldChange={onFieldChange as SimpleProjectFieldChange}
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
