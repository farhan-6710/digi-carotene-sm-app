import type {
  AuthChangeEvent,
  AuthError,
  Provider,
  User,
} from "@supabase/supabase-js";

import { AUTH_FORM_TYPES } from "@/features/auth/constants/auth";
import { OAUTH_CALLBACK_PATH, OAUTH_QUERY_PARAMS } from "@/features/auth/constants/oauthRoutes";
import { buildAuthUrl } from "@/features/auth/utils/authUrlParams";
import {
  openOAuthPopup,
  type OAuthPopupResult,
} from "@/features/auth/utils/oauthPopup";
import { supabase } from "@/services/supabaseClient";

export type AuthOAuthProvider = Extract<Provider, "google" | "facebook">;

// Returns the signed-in user, or null when nobody is logged in.
export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

/** True when the signed-in user has at least one verified MFA factor. */
export async function fetchOwnMfaEnabled(): Promise<boolean> {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  return data.all.some((factor) => factor.status === "verified");
}

// Runs the callback whenever the user signs in or out (ignores the first replay).
export function onAuthChange(
  callback: (user: User | null, event: AuthChangeEvent) => void,
): () => void {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === "INITIAL_SESSION") {
      return;
    }
    callback(session?.user ?? null, event);
  });

  return () => data.subscription.unsubscribe();
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthError | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
): Promise<AuthError | null> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    return error;
  }

  if (data.session) {
    return null;
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return signInError;
}

export type SignInWithOAuthResult = OAuthPopupResult;

export async function signInWithOAuthProvider(
  provider: AuthOAuthProvider,
  isSignup: boolean,
): Promise<SignInWithOAuthResult> {
  const formType = isSignup ? AUTH_FORM_TYPES.signup : AUTH_FORM_TYPES.login;
  const callbackUrl = new URL(`${window.location.origin}${OAUTH_CALLBACK_PATH}`);
  callbackUrl.searchParams.set("next", buildAuthUrl(formType));

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: callbackUrl.toString(),
      skipBrowserRedirect: true,
      queryParams: OAUTH_QUERY_PARAMS[provider],
    },
  });

  if (error) {
    return { ok: false, error };
  }

  if (!data.url) {
    return {
      ok: false,
      error: {
        message: "Could not start Google sign-in.",
        name: "OAuthError",
        status: 400,
      } as AuthError,
    };
  }

  return openOAuthPopup(data.url);
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}
