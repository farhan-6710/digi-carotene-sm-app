import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";

import {
  AuthEmailField,
  AuthFormAlert,
  AuthPasswordField,
} from "@/components/auth/AuthFormFields";
import { AuthOAuthSignIn } from "@/components/auth/AuthOAuthSignIn";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { saveSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { login } from "@/services/auth/authService";

// The sign-in form with email and password. It starts with an error when a link from an email did not work
export function LoginForm() {
  const { linkError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(linkError);

  // Sign in and save the session. AuthPage then opens the right portal
  const signInMutation = useMutation({
    mutationFn: () => login({ email: email.trim(), password }),
    onSuccess: saveSession,
    onError: (signInError) => setError(signInError.message),
  });
  const isSubmitting = signInMutation.isPending;

  const onSubmit = (event) => {
    event.preventDefault();
    setError(null);
    signInMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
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
        onBeforeSignIn={() => setError(null)}
      />
    </div>
  );
}
