import { useState } from "react";

import { removePasswordLogin, updatePassword } from "@/services/auth/authPasswordService";
import type { AccountPasswordDialogProps } from "@/shared/types/account";
import { validateNewPassword } from "@/shared/utils/accountPasswordUtils";
import { showToast } from "@/shared/utils/showToast";

type Args = Pick<AccountPasswordDialogProps, "onOpenChange" | "isChange">;

/** Form state and save / remove actions for `AccountPasswordDialog`. */
export function useAccountPasswordForm({ onOpenChange, isChange }: Args) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoveConfirmOpen, setIsRemoveConfirmOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const resetForm = () => {
    setPassword("");
    setConfirm("");
  };

  const save = async () => {
    const invalid = validateNewPassword(password, confirm);
    if (invalid) {
      showToast("error", invalid);
      return;
    }
    setIsSaving(true);
    const error = await updatePassword(password);
    setIsSaving(false);
    if (error) {
      showToast("error", error.message);
      return;
    }
    showToast(
      "success",
      isChange
        ? "Password changed successfully."
        : "Password set. You can sign in with your email and this password.",
    );
    resetForm();
    onOpenChange(false);
  };

  const remove = async () => {
    setIsRemoving(true);
    const error = await removePasswordLogin();
    setIsRemoving(false);
    setIsRemoveConfirmOpen(false);
    if (error) {
      showToast("error", error.message);
      return;
    }
    showToast(
      "success",
      "Password login removed. You can still sign in with Google or your other connected method.",
    );
    resetForm();
    onOpenChange(false);
  };

  const handleDialogOpenChange = (next: boolean) => {
    if (!next) {
      resetForm();
      setIsRemoveConfirmOpen(false);
    }
    onOpenChange(next);
  };

  return {
    password, setPassword, confirm, setConfirm, isSaving, isRemoving,
    isBusy: isSaving || isRemoving, isRemoveConfirmOpen, setIsRemoveConfirmOpen,
    save, remove, handleDialogOpenChange,
  };
}
