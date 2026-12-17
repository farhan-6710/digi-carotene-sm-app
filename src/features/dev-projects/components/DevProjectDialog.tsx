import { DevProjectLinkFields } from "@/features/dev-projects/components/DevProjectLinkFields";
import {
  DEV_PROJECT_STATUSES,
  DEV_PROJECT_STATUS_OPTIONS,
  type DevProjectStatus,
} from "@/features/dev-projects/constants/devProjectStatus";
import type { DevProjectDialogProps } from "@/features/dev-projects/types/components";
import { SimpleProjectDialog } from "@/features/sm-projects/components/SimpleProjectDialog";
import type { SimpleProjectFieldChange } from "@/features/sm-projects/types/simpleProjectDialog";
import { ComboBox } from "@/shared/components/ComboBox";

export function DevProjectDialog(props: DevProjectDialogProps) {
  const { values, onFieldChange, isSaving = false } = props;

  return (
    <SimpleProjectDialog
      {...props}
      onFieldChange={onFieldChange as SimpleProjectFieldChange}
      kindLabel="Development Project"
      description="Link a client, assign a manager, and capture environment links for this build."
      namePlaceholder="e.g. Client Portal Rebuild"
      extraFields={
        <DevProjectLinkFields values={values} onFieldChange={onFieldChange} disabled={isSaving} />
      }
      statusField={
        <label className="block text-xs font-semibold text-muted-foreground">
          Status
          <div className="mt-2">
            <ComboBox
              value={values.status}
              onChange={(next) => {
                if ((DEV_PROJECT_STATUSES as readonly string[]).includes(next)) {
                  onFieldChange("status", next as DevProjectStatus);
                }
              }}
              options={DEV_PROJECT_STATUS_OPTIONS}
              disabled={isSaving}
              placeholder="Select status"
              listTitle="Project status"
              mode="value"
            />
          </div>
        </label>
      }
    />
  );
}
