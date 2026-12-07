import { AccountDialogFooter } from "@/features/growth-and-analytics/components/accounts/AccountDialogFooter";
import { OrganicAccountFields } from "@/features/growth-and-analytics/components/accounts/OrganicAccountFields";
import type { OrganicAccountDialogProps } from "@/features/growth-and-analytics/types/accountComponents";
import { canSaveOrganicAccount } from "@/features/growth-and-analytics/utils/accounts/accountFormUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function OrganicAccountDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  onFieldChange,
  onSave,
  onDelete,
}: OrganicAccountDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);
  const canSave = canSaveOrganicAccount(values);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEditing ? "Edit Organic Account" : "Connect Organic Account"}
            </DialogTitle>
            <DialogDescription>
              Link an Instagram or Facebook account to pull organic insights from Meta.
            </DialogDescription>
          </DialogHeader>

          <OrganicAccountFields
            values={values}
            isEditing={isEditing}
            onFieldChange={onFieldChange}
          />

          <AccountDialogFooter
            isEditing={isEditing}
            isSaving={isSaving}
            canSave={canSave}
            canRemove={Boolean(onDelete)}
            onRemove={() => setIsConfirmOpen(true)}
            onSave={onSave}
          />
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Remove organic account?"
        description="This removes the account and its stored metrics from the dashboards."
        confirmLabel="Remove account"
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
