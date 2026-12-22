import { AccountDialogFooter } from "@/components/growth/accounts/AccountDialogFooter";
import { OrganicAccountFields } from "@/components/growth/accounts/OrganicAccountFields";
import { canSaveOrganicAccount } from "@/utils/growth/accounts/accountFormUtils";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { useDialogConfirm } from "@/hooks/shared/useDialogConfirm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function OrganicAccountDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  onFieldChange,
  onSave,
  onDelete,
}) {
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
