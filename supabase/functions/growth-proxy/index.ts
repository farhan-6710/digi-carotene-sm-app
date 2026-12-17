/**
 * Growth proxy: calls Meta Graph or Google Ads for the caller with the agency tokens.
 * Only the tokens must stay off the browser; everything else is in src/services/growth.
 * The team (not sales roles) may call any account; a client only their own (RLS decides).
 * Always replies 200 with the upstream JSON, or `{ error: { message } }`.
 *
 * Deploy and secrets: docs/DEPLOY.md
 */
import type { SupabaseClient } from "jsr:@supabase/supabase-js@2";

import { callerClient, CORS_HEADERS, replyJson } from "../_shared/http.ts";
import { callGoogle, googleTargetId, type GoogleRequest } from "./google.ts";
import { callMeta, metaTargetId, type MetaRequest } from "./meta.ts";

type ProxyRequest = ({ provider: "meta" } & MetaRequest) | ({ provider: "google" } & GoogleRequest);

const fail = (message: string) => replyJson({ error: { message } });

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

  const supabase = await callerClient(request);
  if (!supabase) return fail("Sign in again to load Growth data.");

  const body = (await request.json().catch(() => null)) as ProxyRequest | null;
  const targetId =
    body?.provider === "meta" ? metaTargetId(body.url) : body?.provider === "google" ? googleTargetId(body) : null;
  if (!body || !targetId) return fail("Invalid request.");
  if (!(await canUse(supabase, targetId))) return fail("You do not have access to this account.");

  try {
    return replyJson(body.provider === "meta" ? await callMeta(body) : await callGoogle(body));
  } catch (error) {
    console.error("[growth-proxy]", error instanceof Error ? error.message : error);
    return fail("Could not reach Meta or Google. Try again in a moment.");
  }
});
