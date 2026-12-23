import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import {
  AuthFormAlert,
  AuthPasswordField,
} from "@/components/auth/AuthFormFields";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { useAuth } from "@/hooks/auth/useAuth";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { saveUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { updatePassword } from "@/services/account/accountService";
import { validateNewPassword } from "@/utils/account/accountPasswordUtils";
import { showToast } from "@/utils/shared/showToast";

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
      showToast("success", "Password changed successfully.");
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
      <div className="space-y-4">
        <AuthFormAlert
          message="Password changed successfully. Redirecting you to your portal…"
          variant="success"
        />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <AuthPasswordField
        id="reset-password"
        label="New password"
        value={password}
        onChange={setPassword}
        disabled={isSubmitting}
        autoComplete="new-password"
        placeholder="Enter new password"
      />

      <AuthPasswordField
        id="reset-password-confirm"
        label="Confirm password"
        value={confirm}
        onChange={setConfirm}
        disabled={isSubmitting}
        autoComplete="new-password"
        placeholder="Confirm new password"
      />

      {saveMutation.isError ? <AuthFormAlert message={saveMutation.error.message} variant="error" /> : null}

      <Button
        type="submit"
        className={cn(authFormStyles.submitButton, "mt-2")}
        disabled={isSubmitting || !password || !confirm}
      >
        {isSubmitting ? (
          <>
            <LoadingSpinner size="sm" />
            Updating...
          </>
        ) : (
          "Update password"
        )}
      </Button>
    </form>
  );
}
