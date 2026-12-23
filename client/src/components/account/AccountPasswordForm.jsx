import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { RemovePasswordDialog } from "@/components/account/RemovePasswordDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { saveUser } from "@/lib/session";
import { updatePassword } from "@/services/account/accountService";
import { validateNewPassword } from "@/utils/account/accountPasswordUtils";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside AccountPasswordDialog
export function AccountPasswordForm({ isChange, canRemove, onDone }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  // Check and save the new password
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const invalid = validateNewPassword(password, confirm);
      if (invalid) throw new Error(invalid);
      return updatePassword({ password });
    },
    onSuccess: (user) => {
      showToast(
        "success",
        isChange
          ? "Password changed successfully."
          : "Password set. You can sign in with your email and this password.",
      );
      saveUser(user);
      onDone();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <div className="space-y-4 py-1">
        <div className="space-y-2">
          <Label htmlFor="account-password">New password</Label>
          <PasswordInput
            id="account-password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSaving}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="account-password-confirm">Confirm password</Label>
          <PasswordInput
            id="account-password-confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            disabled={isSaving}
          />
        </div>
      </div>

      <DialogFooter className="gap-2 sm:justify-between">
        {canRemove ? (
          <Button
            type="button"
            variant="destructive-outline"
            className="mr-auto"
            disabled={isSaving}
            onClick={() => setIsRemoveOpen(true)}
          >
            Remove password
          </Button>
        ) : null}
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="button"
          disabled={isSaving || !password || !confirm}
          onClick={() => saveMutation.mutate()}
        >
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : isChange ? "Update password" : "Set password"}
        </Button>
      </DialogFooter>

      <RemovePasswordDialog open={isRemoveOpen} onOpenChange={setIsRemoveOpen} onRemoved={onDone} />
    </>
  );
}
