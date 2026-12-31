import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { AuthField, AuthFormError, AuthSubmitButton } from "@/components/auth/AuthFormFields";
import { AuthFormHeading } from "@/components/auth/AuthFormHeading";
import { AuthSwitchLink } from "@/components/auth/AuthSwitchLink";
import { CheckYourInbox } from "@/components/auth/CheckYourInbox";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { useAuth } from "@/hooks/auth/useAuth";
import { requestPasswordReset } from "@/services/account/accountService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { getSiteOrigin } from "@/utils/shared/platform";

// Asks for the email and sends a link to choose a new password. It starts with an error when an older link did not work
export function ForgotPasswordForm() {
  const { linkError } = useAuth();
  const [email, setEmail] = useState("");

  // Email a link to choose a new password
  const resetMutation = useMutation({
    mutationFn: () =>
      requestPasswordReset({
        email: email.trim(),
        redirect_to: `${getSiteOrigin()}${buildAuthUrl(AUTH_FORM_TYPES.resetPassword)}`,
      }),
  });

  const onSubmit = (event) => {
    event.preventDefault();
    resetMutation.mutate();
  };

  if (resetMutation.isSuccess) {
    return (
      <>
        <CheckYourInbox
          email={email.trim()}
          text="If this email has an account, we sent it a link. Open it to choose a new password."
          onBack={resetMutation.reset}
        />
        <AuthSwitchLink question="Remembered it?" label="Sign in" to={AUTH_FORM_TYPES.login} />
      </>
    );
  }

  return (
    <>
      <AuthFormHeading view={AUTH_FORM_TYPES.forgotPassword} />
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthField
          id="forgot-password-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          disabled={resetMutation.isPending}
        />
        <AuthFormError message={resetMutation.isIdle ? linkError : resetMutation.error?.message} />
        <AuthSubmitButton isSaving={resetMutation.isPending} savingLabel="Sending…">
          Send me a link
        </AuthSubmitButton>
      </form>
      <AuthSwitchLink question="Remembered it?" label="Sign in" to={AUTH_FORM_TYPES.login} />
    </>
  );
}
