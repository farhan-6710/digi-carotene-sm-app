import { ProjectDialogFullFields } from "@/features/sm-projects/components/ProjectDialogFullFields";
import { ProjectDialogSocialFields } from "@/features/sm-projects/components/ProjectDialogSocialFields";
import { hasRequiredProjectFields } from "@/features/sm-projects/utils/projectDialogUtils";
import type { ProjectDialogProps } from "@/features/sm-projects/types/projectDialog";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function ProjectDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  socialsOnly = false,
  values,
  formSeeds = null,
  onFieldChange,
  onClientChange,
  onManagerChange,
  onTeamMemberIdsChange,
  onActiveChange,
  onSave,
  onDelete,
}: ProjectDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);
  const canSave = socialsOnly || hasRequiredProjectFields(values);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {socialsOnly ? "Edit social links" : isEditing ? "Edit Project" : "Add Project"}
            </DialogTitle>
            <DialogDescription>
              {socialsOnly
                ? "Update Facebook, Instagram, LinkedIn, YouTube, and Google profile URLs for this project."
                : "Link a client, set social profile URLs, assign a manager, and add optional team members. Posts are created against projects."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
            {socialsOnly ? (
              <ProjectDialogSocialFields
                values={values}
                onFieldChange={onFieldChange}
                disabled={isSaving}
              />
            ) : (
              <ProjectDialogFullFields
                open={open}
                isEditing={isEditing}
                values={values}
                formSeeds={formSeeds}
                onFieldChange={onFieldChange}
                onClientChange={onClientChange}
                onManagerChange={onManagerChange}
                onTeamMemberIdsChange={onTeamMemberIdsChange}
                onActiveChange={onActiveChange}
                disabled={isSaving}
              />
            )}
          </div>

          <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
            {isEditing && onDelete && !socialsOnly ? (
              <Button
                variant="destructive-outline"
                onClick={() => setIsConfirmOpen(true)}
                className="mr-auto"
                disabled={isSaving}
              >
                Remove Project
              </Button>
            ) : null}
            <DialogClose asChild>
              <Button variant="outline" disabled={isSaving}>
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={onSave} disabled={!canSave || isSaving}>
              {isSaving
                ? "Saving..."
                : socialsOnly
                  ? "Save social links"
                  : isEditing
                    ? "Save Changes"
                    : "Add Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Remove project?"
        description="This permanently deletes the project. Posts linked to it must be removed first."
        confirmLabel="Remove project"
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
