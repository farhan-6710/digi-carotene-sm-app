import type { AuthError, UserIdentity } from "@supabase/supabase-js";

import { AUTH_FORM_TYPES, type AuthFormType } from "@/features/auth/constants/auth";
import { buildAuthUrl } from "@/features/auth/utils/authUrlParams";
import type { SignUpResult } from "@/features/auth/types/types";
import { supabase } from "@/services/supabaseClient";

/** Absolute URL of an `/auth` form, for Supabase email links. */
function authRedirectUrl(formType: AuthFormType): string {
  return `${window.location.origin}${buildAuthUrl(formType)}`;
}

/** With "Confirm email" on, Supabase returns no session until the emailed link is opened. */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: authRedirectUrl(AUTH_FORM_TYPES.login),
    },
  });
  return { error, needsConfirmation: !error && !data.session };
}

// Sets or replaces the Auth password (hashed in auth.users). Works for email and
// OAuth users so they can also sign in with email + password. Marks metadata so
// the Account UI can show "password set" without storing any secret in profiles.
export async function updatePassword(
  password: string,
): Promise<AuthError | null> {
  const { error } = await supabase.auth.updateUser({
    password,
    data: { password_set: true },
  });
  return error;
}

// Sends a password-reset email. User lands on reset-password form via the link.
export async function requestPasswordReset(
  email: string,
): Promise<AuthError | null> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: authRedirectUrl(AUTH_FORM_TYPES.resetPassword),
  });
  return error;
}

// Emails a one-time sign-in link; a new account is created and linked to the
// client row with the same email on first sign-in (client portal invite).
export async function sendPortalInvite(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true, emailRedirectTo: authRedirectUrl(AUTH_FORM_TYPES.login) },
  });
  if (error) throw new Error(error.message ?? "Failed to send the portal invite.");
}

// Removes email/password login when the user still has another identity (e.g. Google).
// Email-only accounts cannot remove their only sign-in method.
export async function removePasswordLogin(): Promise<AuthError | Error | null> {
  const { data, error } = await supabase.auth.getUserIdentities();
  if (error) {
    return error;
  }

  const identities = data.identities ?? [];
  const emailIdentity = identities.find(
    (identity: UserIdentity) => identity.provider === "email",
  );
  const hasOtherSignIn = identities.some(
    (identity: UserIdentity) => identity.provider !== "email",
  );

  if (!hasOtherSignIn) {
    return new Error(
      "You can't remove your password without another sign-in method (e.g. Google).",
    );
  }

  if (emailIdentity) {
    const { error: unlinkError } = await supabase.auth.unlinkIdentity(emailIdentity);
    if (unlinkError) {
      return unlinkError;
    }
  }

  const { error: metaError } = await supabase.auth.updateUser({
    data: { password_set: false },
  });
  return metaError;
}
