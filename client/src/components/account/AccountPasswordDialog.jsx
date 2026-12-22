import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { ACCOUNT_PASSWORD_HINT } from "@/constants/account/accountPassword";
import { useAccountPasswordForm } from "@/hooks/account/useAccountPasswordForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export function AccountPasswordDialog({
  open,
  onOpenChange,
  email,
  isChange,
  canRemove,
}) {
  const form = useAccountPasswordForm({ onOpenChange, isChange });

  return (
    <>
      <Dialog open={open} onOpenChange={form.handleDialogOpenChange}>
        <DialogContent className="max-w-md!">
          <DialogHeader>
            <DialogTitle>
              {isChange ? "Change password" : "Set password"}
            </DialogTitle>
            <DialogDescription>
              {ACCOUNT_PASSWORD_HINT}
              {email ? (
                <>
                  {" "}
                  Your email is{" "}
                  <span className="font-medium text-foreground">{email}</span>.
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="space-y-2">
              <Label htmlFor="account-password">New password</Label>
              <PasswordInput
                id="account-password"
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => form.setPassword(event.target.value)}
                disabled={form.isBusy}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account-password-confirm">Confirm password</Label>
              <PasswordInput
                id="account-password-confirm"
                autoComplete="new-password"
                value={form.confirm}
                onChange={(event) => form.setConfirm(event.target.value)}
                disabled={form.isBusy}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:justify-between">
            {canRemove ? (
              <Button
                type="button"
                variant="destructive-outline"
                className="mr-auto"
                disabled={form.isBusy}
                onClick={() => form.setIsRemoveConfirmOpen(true)}
              >
                Remove password
              </Button>
            ) : null}
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={form.isBusy}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              disabled={form.isBusy || !form.password || !form.confirm}
              onClick={() => void form.save()}
            >
              {form.isSaving
                ? "Saving..."
                : isChange
                  ? "Update password"
                  : "Set password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={form.isRemoveConfirmOpen}
        onOpenChange={form.setIsRemoveConfirmOpen}
        title="Remove password login?"
        description="You will no longer be able to sign in with email and password. Other connected methods still work."
        confirmLabel="Remove password"
        confirmVariant="destructive"
        loading={form.isRemoving}
        onConfirm={() => void form.remove()}
      />
    </>
  );
}
