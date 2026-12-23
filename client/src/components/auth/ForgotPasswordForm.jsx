import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";

import {
  AuthEmailField,
  AuthFormAlert,
} from "@/components/auth/AuthFormFields";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { requestPasswordReset } from "@/services/account/accountService";

// Asks for the email and sends a link to choose a new password
export function ForgotPasswordForm() {
  const { linkError } = useAuth();
  const [email, setEmail] = useState("");

  // Email a link to choose a new password
  const resetMutation = useMutation({
    mutationFn: () =>
      requestPasswordReset({
        email: email.trim(),
        redirect_to: `${window.location.origin}${buildAuthUrl(AUTH_FORM_TYPES.resetPassword)}`,
      }),
  });
  const isSubmitting = resetMutation.isPending;

  const onSubmit = (event) => {
    event.preventDefault();
    resetMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthEmailField
          id="forgot-password-email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />

        {resetMutation.isIdle && linkError ? <AuthFormAlert message={linkError} variant="error" /> : null}
        {resetMutation.isError ? <AuthFormAlert message={resetMutation.error.message} variant="error" /> : null}
        {resetMutation.isSuccess ? (
          <AuthFormAlert
            message="If an account exists for that email, we sent a reset link. Check your inbox."
            variant="success"
          />
        ) : null}

        <Button
          type="submit"
          className={cn(authFormStyles.submitButton, "mt-2")}
          disabled={isSubmitting || !email.trim()}
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" />
              Sending link...
            </>
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link
          to={buildAuthUrl(AUTH_FORM_TYPES.login)}
          className="font-semibold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
