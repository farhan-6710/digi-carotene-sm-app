import { AccountDialogFooter } from "@/features/growth-and-analytics/components/accounts/AccountDialogFooter";
import { AdAccountFields } from "@/features/growth-and-analytics/components/accounts/AdAccountFields";
import type { AdAccountDialogProps } from "@/features/growth-and-analytics/types/accountComponents";
import { canSaveAdAccount } from "@/features/growth-and-analytics/utils/accounts/accountFormUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { BRAND } from "@/shared/constants/brand";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function AdAccountDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  onFieldChange,
  onSave,
  onDelete,
}: AdAccountDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);
  const isGoogle = values.platform === "google_ads";
  const canSave = canSaveAdAccount(values, isEditing);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEditing ? "Edit Ad Account" : "Connect Ad Account"}
            </DialogTitle>
            <DialogDescription>
              {isGoogle
                ? `Link a Google Ads customer account under ${BRAND.name}’s manager account.`
                : "Link a Meta ad account to pull paid campaign performance."}
            </DialogDescription>
          </DialogHeader>

          <AdAccountFields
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
        title="Remove ad account?"
        description="This removes the ad account and its campaign metrics from the dashboards."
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
