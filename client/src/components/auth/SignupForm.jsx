import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import {
  AuthEmailField,
  AuthFormAlert,
  AuthNameField,
  AuthPasswordField,
} from "@/components/auth/AuthFormFields";
import { AuthOAuthSignIn } from "@/components/auth/AuthOAuthSignIn";
import { authFormStyles } from "@/constants/auth/authFormStyles";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { AUTH_FORM_TYPES, MIN_AUTH_PASSWORD_LENGTH } from "@/constants/auth/auth";
import { SIGNUP_CONFIRM_MESSAGE } from "@/constants/auth/authPageCopy";
import { BRAND } from "@/constants/shared/brand";
import { saveSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { signup } from "@/services/auth/authService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

// The form to create an account with email and password
export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const clearMessages = () => {
    setError(null);
    setNotice(null);
  };

  // Check the form, then create the account. Without a session, the email must be confirmed first
  const signUpMutation = useMutation({
    mutationFn: () => {
      if (!name.trim()) throw new Error("Name is required.");
      if (password.length < MIN_AUTH_PASSWORD_LENGTH) {
        throw new Error(`Password must be at least ${MIN_AUTH_PASSWORD_LENGTH} characters.`);
      }
      return signup({
        full_name: name.trim(),
        email: email.trim(),
        password,
        redirect_to: `${window.location.origin}${buildAuthUrl(AUTH_FORM_TYPES.login)}`,
      });
    },
    onSuccess: ({ session }) => (session ? saveSession(session) : setNotice(SIGNUP_CONFIRM_MESSAGE)),
    onError: (signUpError) => setError(signUpError.message),
  });
  const isSubmitting = signUpMutation.isPending;

  const onSubmit = (event) => {
    event.preventDefault();
    clearMessages();
    signUpMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthNameField id="signup-name" value={name} onChange={setName} disabled={isSubmitting} />

        <AuthEmailField
          id="signup-email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />

        <AuthPasswordField
          id="signup-password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a password"
          disabled={isSubmitting}
        />

        {error ? <AuthFormAlert message={error} variant="error" /> : null}
        {notice ? <AuthFormAlert message={notice} variant="success" /> : null}

        <Button
          type="submit"
          className={cn(authFormStyles.submitButton, "mt-2")}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <AuthOAuthSignIn
        disabled={isSubmitting}
        isSignup
        onError={setError}
        onBeforeSignIn={clearMessages}
      />

      <p className="text-center text-xs text-muted-foreground">
        After sign-up you may need to wait until {BRAND.name} Management grants
        team or client portal access.
      </p>
    </div>
  );
}
