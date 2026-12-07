import { TeamMemberRemoveConfirms } from "@/features/team-management/components/TeamMemberRemoveConfirms";
import { TeamMemberDialogFormFields } from "@/features/team-management/components/TeamMemberDialogFormFields";
import type { TeamMemberDialogProps } from "@/features/team-management/types/components";
import { validateTeamMemberForm } from "@/features/team-management/utils/teamMemberFormUtils";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function TeamMemberDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  onFieldChange,
  onOnLeaveChange,
  onSave,
  onDelete,
}: TeamMemberDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);

  const canSave = validateTeamMemberForm(values) === null;
  const memberName = values.memberName.trim() || "this team member";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEditing ? "Edit Team Member" : "Add Team Member"}
            </DialogTitle>
            <DialogDescription>
              Enter name, email, mobile number, and role. Name and email are
              required.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
            <TeamMemberDialogFormFields
              values={values}
              onFieldChange={onFieldChange}
              disabled={isSaving}
            />
            <label className="flex items-start justify-between gap-4 rounded-lg border border-border px-3 py-3">
              <span className="space-y-1">
                <span className="block text-sm font-medium">On leave</span>
                <span className="block text-xs text-muted-foreground">
                  Round-robin lead assignment skips members on leave.
                </span>
              </span>
              <Switch
                checked={values.onLeave}
                onCheckedChange={onOnLeaveChange}
                disabled={isSaving}
                aria-label="On leave"
              />
            </label>
          </div>

          <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
            {isEditing && onDelete ? (
              <Button
                variant="destructive-outline"
                onClick={() => setIsConfirmOpen(true)}
                className="mr-auto"
                disabled={isSaving}
              >
                Remove Team Member
              </Button>
            ) : null}
            <DialogClose asChild>
              <Button variant="outline" disabled={isSaving}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={onSave}
              disabled={!canSave || isSaving}
              className="rounded-full"
            >
              {isSaving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Team Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TeamMemberRemoveConfirms
        dialogOpen={open}
        memberName={memberName}
        isSaving={isSaving}
        confirmOpen={isConfirmOpen}
        onConfirmOpenChange={setIsConfirmOpen}
        onDelete={onDelete}
      />
    </>
  );
}
