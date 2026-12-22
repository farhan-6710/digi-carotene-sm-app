import { supabase } from "@/services/supabaseClient";

/** Reads the current session once. */
export async function fetchSessionCheck() {
  const { data, error } = await supabase.auth.getSession();
  return { hasSession: Boolean(data.session), error: error?.message ?? null };
}

/** Calls back on every SIGNED_IN event that carries a session. Returns unsubscribe. */
export function onSignedIn(callback) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session) {
      callback();
    }
  });
  return () => data.subscription.unsubscribe();
}
