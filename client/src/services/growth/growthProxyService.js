import { supabase } from "@/services/supabaseClient";

/**
 * Calls Meta Graph or Google Ads through the `growth-proxy` edge function, which holds the
 * agency tokens. Replies are the upstream JSON, or `{ error: { message } }`.
 */
export async function callGrowthProxy(request) {
  const { data, error } = await supabase.functions.invoke("growth-proxy", { body: request });
  if (error || !data || typeof data !== "object") {
    throw new Error("Could not reach Meta or Google. Check your connection and try again.");
  }
  return data;
}
