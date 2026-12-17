/**
 * Growth proxy: calls Meta Graph or Google Ads for the signed-in user, adding the
 * agency's shared tokens here so they never reach the browser.
 * Delivery team (not sales roles) may call any id; a client only ids of their own Growth accounts (RLS decides).
 * Always replies 200 with the upstream JSON, or `{ error: { message } }`.
 *
 * Deploy:  bunx supabase functions deploy growth-proxy --project-ref zobqjcjljathvastszep
 * Secrets: META_SYSTEM_USER_TOKEN, GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_OAUTH_CLIENT_ID,
 *          GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN
 */
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

import { callGoogle, googleTargetId, type GoogleRequest } from "./google.ts";
import { callMeta, metaTargetId, type MetaRequest } from "./meta.ts";

type ProxyRequest = ({ provider: "meta" } & MetaRequest) | ({ provider: "google" } & GoogleRequest);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: unknown): Response {
  return Response.json(body, { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });
}

function fail(message: string): Response {
  return reply({ error: { message } });
}

/** Delivery team: any id. Client: only an id of a Growth account RLS lets them read. */
async function canUse(supabase: SupabaseClient, externalId: string): Promise<boolean> {
  const { data: isDeliveryTeam } = await supabase.rpc("is_delivery_team");
  if (isDeliveryTeam === true) return true;

  const [organic, ads] = await Promise.all([
    supabase.from("growth_organic_accounts").select("id").eq("account_id", externalId).limit(1),
    supabase.from("growth_ad_accounts").select("id").eq("ad_account_id", externalId).limit(1),
  ]);
  return Boolean(organic.data?.length || ads.data?.length);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (request.method !== "POST") return fail("Method not allowed.");

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: request.headers.get("Authorization") ?? "" } } },
  );
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return fail("Sign in again to load Growth data.");

  const body = (await request.json().catch(() => null)) as ProxyRequest | null;
  const targetId =
    body?.provider === "meta" ? metaTargetId(body.url) : body?.provider === "google" ? googleTargetId(body) : null;
  if (!body || !targetId) return fail("Invalid request.");
  if (!(await canUse(supabase, targetId))) return fail("You do not have access to this account.");

  try {
    return reply(body.provider === "meta" ? await callMeta(body) : await callGoogle(body));
  } catch (error) {
    console.error("[growth-proxy]", error instanceof Error ? error.message : error);
    return fail("Could not reach Meta or Google. Try again in a moment.");
  }
});
