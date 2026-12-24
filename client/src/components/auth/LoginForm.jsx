import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";

import { AuthField, AuthFormError, AuthPasswordField, AuthSubmitButton } from "@/components/auth/AuthFormFields";
import { AuthFormHeading } from "@/components/auth/AuthFormHeading";
import { AuthOAuthSignIn } from "@/components/auth/AuthOAuthSignIn";
import { AuthSwitchLink } from "@/components/auth/AuthSwitchLink";
import { TestAccountsDialog } from "@/components/auth/TestAccountsDialog";
import { Button } from "@/components/ui/button";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { useAuth } from "@/hooks/auth/useAuth";
import { saveSession } from "@/lib/session";
import { login } from "@/services/auth/authService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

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
    <>
      <AuthFormHeading view={AUTH_FORM_TYPES.login} />
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />
        <AuthPasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          disabled={isSubmitting}
          labelAction={
            <Button asChild variant="link" size="inline">
              <Link to={buildAuthUrl(AUTH_FORM_TYPES.forgotPassword)}>Forgot password?</Link>
            </Button>
          }
        />
        <AuthFormError message={error} />
        <AuthSubmitButton isSaving={isSubmitting} savingLabel="Signing in…">
          Sign in
        </AuthSubmitButton>
      </form>
      <AuthOAuthSignIn disabled={isSubmitting} onError={setError} onBeforeSignIn={() => setError(null)} />
      {import.meta.env.DEV && import.meta.env.VITE_APP_ENV === "development" ? <TestAccountsDialog /> : null}
      <AuthSwitchLink question="First time here?" label="Create your account" to={AUTH_FORM_TYPES.signup} />
    </>
  );
}
