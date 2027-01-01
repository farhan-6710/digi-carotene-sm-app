import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { FormSheet } from "@/components/shared/FormSheet";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { MIN_AUTH_PASSWORD_LENGTH } from "@/constants/auth/auth";
import { validateNewPassword } from "@/utils/account/newPassword";
import { useAuth } from "@/hooks/auth/useAuth";
import { saveUser } from "@/lib/session";
import { updatePassword } from "@/services/account/accountService";
import { getUserEmail } from "@/utils/auth/authUserDisplay";
import { showToast } from "@/utils/shared/showToast";

// The form to set or change the password for signing in with email
export function PasswordFormSheet({ title, onClose }) {
  const { user } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // Check and save the new password
  const saveMutation = useMutation({
    mutationFn: () => {
      const problem = validateNewPassword(password, confirm);
      if (problem) throw new Error(problem);
      return updatePassword({ password });
    },
    onSuccess: (savedUser) => {
      showToast("success", "Password saved. Use it with your email the next time you sign in.");
      saveUser(savedUser);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <FormSheet
      title={title}
      description={`For signing in with ${getUserEmail(user)}.`}
      hasUnsavedChanges={Boolean(password || confirm)}
      isSaving={saveMutation.isPending}
      canSave={Boolean(password && confirm)}
      saveLabel="Save password"
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <div className="space-y-2">
        <label htmlFor="account-password" className={FIELD_LABEL_CLASS}>
          New password
        </label>
        <PasswordInput
          id="account-password"
          autoComplete="new-password"
          aria-describedby="account-password-help"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={saveMutation.isPending}
        />
        <p id="account-password-help" className="text-xs text-muted-foreground">
          At least {MIN_AUTH_PASSWORD_LENGTH} characters.
        </p>
      </div>
      <div className="space-y-2">
        <label htmlFor="account-password-confirm" className={FIELD_LABEL_CLASS}>
          Confirm password
        </label>
        <PasswordInput
          id="account-password-confirm"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          disabled={saveMutation.isPending}
        />
      </div>
    </FormSheet>
  );
}
