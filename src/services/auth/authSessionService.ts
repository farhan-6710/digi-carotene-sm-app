import { supabase } from "@/services/supabaseClient";

export type SessionCheck = { hasSession: boolean; error: string | null };

/** Reads the current session once. */
export async function fetchSessionCheck(): Promise<SessionCheck> {
  const { data, error } = await supabase.auth.getSession();
  return { hasSession: Boolean(data.session), error: error?.message ?? null };
}

/** Calls back on every SIGNED_IN event that carries a session. Returns unsubscribe. */
export function onSignedIn(callback: () => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session) {
      callback();
    }
  });
  return () => data.subscription.unsubscribe();
}
