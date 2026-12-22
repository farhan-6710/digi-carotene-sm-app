import { Link } from "react-router";

import {
  AuthEmailField,
  AuthFormAlert,
  AuthPasswordField,
} from "@/components/auth/AuthFormFields";
import { AuthOAuthSignIn } from "@/components/auth/AuthOAuthSignIn";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { useLoginForm } from "@/hooks/auth/useLoginForm";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    error,
    setError,
    isSubmitting,
    handleSubmit,
    clearError,
  } = useLoginForm();

  return (
    <div className="space-y-6">
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <AuthEmailField
          id="login-email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />

        <div className="space-y-2">
          <AuthPasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isSubmitting}
          />
          <div className="flex justify-end">
            <Link
              to={buildAuthUrl(AUTH_FORM_TYPES.forgotPassword)}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {error ? <AuthFormAlert message={error} variant="error" /> : null}

        <Button
          type="submit"
          className={cn(authFormStyles.submitButton, "mt-2")}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" />
              Signing in...
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <AuthOAuthSignIn
        disabled={isSubmitting}
        onError={setError}
        onBeforeSignIn={clearError}
      />
    </div>
  );
}
