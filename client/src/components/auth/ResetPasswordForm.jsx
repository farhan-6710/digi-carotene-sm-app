import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { AuthFormError, AuthPasswordField, AuthSubmitButton } from "@/components/auth/AuthFormFields";
import { AuthFormHeading } from "@/components/auth/AuthFormHeading";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ACCOUNT_PASSWORD_MIN_LENGTH } from "@/constants/account/accountPassword";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { useAuth } from "@/hooks/auth/useAuth";
import { saveUser } from "@/lib/session";
import { updatePassword } from "@/services/account/accountService";
import { validateNewPassword } from "@/utils/account/accountPasswordUtils";

const REDIRECT_DELAY_MS = 1200;

// The form to choose a new password, opened from the link in the email
export function ResetPasswordForm() {
  const { homePath, clearPasswordRecovery } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // Check and save the new password, then open the portal
  const saveMutation = useMutation({
    mutationFn: () => {
      const invalid = validateNewPassword(password, confirm);
      if (invalid) throw new Error(invalid);
      return updatePassword({ password });
    },
    onSuccess: (user) => {
      saveUser(user);
      clearPasswordRecovery();
      window.setTimeout(() => navigate(homePath, { replace: true }), REDIRECT_DELAY_MS);
    },
  });
  const isSubmitting = saveMutation.isPending;

  const onSubmit = (event) => {
    event.preventDefault();
    saveMutation.mutate();
  };

  if (saveMutation.isSuccess) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
        <h1 className="page-title">Your new password is saved</h1>
        <p className="text-muted-foreground">Your portal opens now.</p>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <AuthFormHeading view={AUTH_FORM_TYPES.resetPassword} />
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthPasswordField
          id="reset-password"
          label="New password"
          hint={`At least ${ACCOUNT_PASSWORD_MIN_LENGTH} characters.`}
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          disabled={isSubmitting}
        />
        <AuthPasswordField
          id="reset-password-confirm"
          label="The same password again"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          disabled={isSubmitting}
        />
        <AuthFormError message={saveMutation.error?.message} />
        <AuthSubmitButton isSaving={isSubmitting} savingLabel="Saving…">
          Save new password
        </AuthSubmitButton>
      </form>
    </>
  );
}
