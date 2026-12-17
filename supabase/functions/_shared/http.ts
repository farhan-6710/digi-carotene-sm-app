/** Shared by the edge functions: CORS, JSON replies and the signed-in caller. */
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function replyJson(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });
}

/** A Supabase client acting as the caller, so RLS applies. Null when nobody is signed in. */
export async function callerClient(request: Request): Promise<SupabaseClient | null> {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: request.headers.get("Authorization") ?? "" } } },
  );
  const { data } = await supabase.auth.getUser();
  return data.user ? supabase : null;
}
