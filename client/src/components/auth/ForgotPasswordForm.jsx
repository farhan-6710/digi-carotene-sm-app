import { Link } from "react-router";

import {
  AuthEmailField,
  AuthFormAlert,
} from "@/components/auth/AuthFormFields";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { useForgotPasswordForm } from "@/hooks/auth/useForgotPasswordForm";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ForgotPasswordForm() {
  const { email, setEmail, error, success, isSubmitting, handleSubmit } =
    useForgotPasswordForm();

  return (
    <div className="space-y-6">
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <AuthEmailField
          id="forgot-password-email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />

        {error ? <AuthFormAlert message={error} variant="error" /> : null}
        {success ? <AuthFormAlert message={success} variant="success" /> : null}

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
