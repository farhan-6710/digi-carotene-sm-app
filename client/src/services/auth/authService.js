import { AUTH_FORM_TYPES } from "@/features/auth/constants/auth";
import { OAUTH_CALLBACK_PATH, OAUTH_QUERY_PARAMS } from "@/features/auth/constants/oauthRoutes";
import { buildAuthUrl } from "@/features/auth/utils/authUrlParams";
import { openOAuthPopup } from "@/features/auth/utils/oauthPopup";
import { supabase } from "@/services/supabaseClient";

// Returns the signed-in user, or null when nobody is logged in.
export async function getCurrentUser() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

/** True when the signed-in user has at least one verified MFA factor. */
export async function fetchOwnMfaEnabled() {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  return data.all.some((factor) => factor.status === "verified");
}

// Runs the callback whenever the user signs in or out (ignores the first replay).
export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === "INITIAL_SESSION") {
      return;
    }
    callback(session?.user ?? null, event);
  });

  return () => data.subscription.unsubscribe();
}

export async function signInWithEmail(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error;
}

export async function signInWithOAuthProvider(provider, isSignup) {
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
      },
    };
  }

  return openOAuthPopup(data.url);
}

export async function signOut() {
  await supabase.auth.signOut();
}
