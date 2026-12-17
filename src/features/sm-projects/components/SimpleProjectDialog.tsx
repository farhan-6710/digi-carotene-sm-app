import { ProjectClientField } from "@/features/sm-projects/components/ProjectClientField";
import { ProjectDateFields } from "@/features/sm-projects/components/ProjectDateFields";
import { ProjectTeamFields } from "@/features/sm-projects/components/ProjectTeamFields";
import { SimpleProjectDialogFooter } from "@/features/sm-projects/components/SimpleProjectDialogFooter";
import type { SimpleProjectDialogProps } from "@/features/sm-projects/types/simpleProjectDialog";
import { hasRequiredProjectFields } from "@/features/sm-projects/utils/projectDialogUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
import { cn } from "@/shared/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** Dialog shared by development and other projects; kind-specific fields come in as slots. */
export function SimpleProjectDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  formSeeds = null,
  onFieldChange,
  onSave,
  onDelete,
  kindLabel,
  description,
  namePlaceholder,
  extraFields,
  statusField,
}: SimpleProjectDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);
  const canSave = hasRequiredProjectFields(values);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>{isEditing ? `Edit ${kindLabel}` : `Add ${kindLabel}`}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
            <label className="block text-xs font-semibold text-muted-foreground">
              Project name
              <input
                value={values.projectName}
                onChange={(e) => onFieldChange("projectName", e.target.value)}
                className={cn(formFieldClassName, "mt-2")}
                placeholder={namePlaceholder}
                disabled={isSaving}
              />
            </label>
            <ProjectClientField
              value={values.clientId}
              onChange={(clientId) => onFieldChange("clientId", clientId)}
              disabled={isSaving}
              preload={open}
              seedClient={formSeeds?.client}
              placeholder="Select client"
            />
            <ProjectTeamFields
              managerId={values.managerId}
              teamMemberIds={values.teamMemberIds}
              onManagerChange={(managerId) => onFieldChange("managerId", managerId)}
              onTeamMemberIdsChange={(ids) => onFieldChange("teamMemberIds", ids)}
              disabled={isSaving}
              preload={open}
              seeds={formSeeds}
            />
            <label className="block text-xs font-semibold text-muted-foreground">
              Description
              <textarea
                value={values.description}
                onChange={(e) => onFieldChange("description", e.target.value)}
                className={cn(formFieldClassName, "mt-2 min-h-20 resize-y")}
                placeholder="What is this project about?"
                disabled={isSaving}
              />
            </label>
            {extraFields}
            <ProjectDateFields
              startDate={values.startDate}
              etaDate={values.etaDate}
              onChange={onFieldChange}
              disabled={isSaving}
            />
            {statusField}
          </div>

          <SimpleProjectDialogFooter
            isSaving={isSaving}
            canSave={canSave}
            onSave={onSave}
            onRequestDelete={isEditing && onDelete ? () => setIsConfirmOpen(true) : undefined}
          />
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`Delete ${kindLabel.toLowerCase()}?`}
        description="This cannot be undone."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          await onDelete?.();
          setIsConfirmOpen(false);
        }}
      />
    </>
  );
}
