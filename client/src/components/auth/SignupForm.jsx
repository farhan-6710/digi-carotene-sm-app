import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { AuthField, AuthFormError, AuthPasswordField, AuthSubmitButton } from "@/components/auth/AuthFormFields";
import { AuthFormHeading } from "@/components/auth/AuthFormHeading";
import { AuthGoogleButton } from "@/components/auth/AuthGoogleButton";
import { AuthSwitchLink } from "@/components/auth/AuthSwitchLink";
import { CheckYourInbox } from "@/components/auth/CheckYourInbox";
import { AUTH_FORM_TYPES, MIN_AUTH_PASSWORD_LENGTH } from "@/constants/auth/auth";
import { NEW_ORGANISATION_TEXT } from "@/constants/auth/authPageCopy";
import { CREATE_ORGANISATION_PATH } from "@/constants/routes/authRoutes";
import { saveSession } from "@/lib/session";
import { signup } from "@/services/auth/authService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { getSiteOrigin } from "@/utils/shared/platform";

// The form to create an account with email and password
export function SignupForm() {
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isEmailSent, setIsEmailSent] = useState(false);

  // Check the form, then create the account. Without a session, the email must be confirmed first
  const signUpMutation = useMutation({
    mutationFn: () => {
      if (!name.trim()) throw new Error("Enter your name.");
      if (password.length < MIN_AUTH_PASSWORD_LENGTH) {
        throw new Error(`The password needs at least ${MIN_AUTH_PASSWORD_LENGTH} characters.`);
      }
      return signup({
        full_name: name.trim(),
        email: email.trim(),
        password,
        // The link may open on another device, so the next page is in its address
        redirect_to: `${getSiteOrigin()}${buildAuthUrl(AUTH_FORM_TYPES.login, next)}`,
      });
    },
    onSuccess: ({ session }) => (session ? saveSession(session) : setIsEmailSent(true)),
    onError: (signUpError) => setError(signUpError.message),
  });
  const isSubmitting = signUpMutation.isPending;

  const onSubmit = (event) => {
    event.preventDefault();
    setError(null);
    signUpMutation.mutate();
  };

  if (isEmailSent) {
    return (
      <>
        <CheckYourInbox
          email={email.trim()}
          text="Open the link in our email to finish your account."
          onBack={() => setIsEmailSent(false)}
        />
        <AuthSwitchLink question="You already had an account?" label="Sign in" to={AUTH_FORM_TYPES.login} />
      </>
    );
  }

  return (
    <>
      <AuthFormHeading view={AUTH_FORM_TYPES.signup} text={next === CREATE_ORGANISATION_PATH ? NEW_ORGANISATION_TEXT : undefined} />
      <form onSubmit={onSubmit} className="space-y-5">
        <AuthField id="signup-name" label="Name" autoComplete="name" value={name} onChange={setName} disabled={isSubmitting} />
        <AuthField
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          disabled={isSubmitting}
        />
        <AuthPasswordField
          id="signup-password"
          label="Password"
          hint={`At least ${MIN_AUTH_PASSWORD_LENGTH} characters.`}
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          disabled={isSubmitting}
        />
        <AuthFormError message={error} />
        <AuthSubmitButton isSaving={isSubmitting} savingLabel="Creating your account…">
          Create account
        </AuthSubmitButton>
      </form>
      <AuthGoogleButton disabled={isSubmitting} isSignup onError={setError} onBeforeSignIn={() => setError(null)} />
      <AuthSwitchLink question="Already have an account?" label="Sign in" to={AUTH_FORM_TYPES.login} />
    </>
  );
}
