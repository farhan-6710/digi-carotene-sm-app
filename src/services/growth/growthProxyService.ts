import { supabase } from "@/services/supabaseClient";

export type GrowthProxyRequest =
  | { provider: "meta"; url: string; asPage?: boolean }
  | { provider: "google"; customerId: string; managerId: string; query: string; pageToken?: string };

/**
 * Calls Meta Graph or Google Ads through the `growth-proxy` edge function, which holds the
 * agency tokens. Replies are the upstream JSON, or `{ error: { message } }`.
 */
export async function callGrowthProxy(
  request: GrowthProxyRequest,
): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.functions.invoke("growth-proxy", { body: request });
  if (error || !data || typeof data !== "object") {
    throw new Error("Could not reach Meta or Google. Check your connection and try again.");
  }
  return data as Record<string, unknown>;
}
