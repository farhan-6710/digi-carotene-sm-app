import { supabase } from "@/services/supabaseClient";

/**
 * POSTs JSON to a Hostinger PHP endpoint (Resend emails) as the signed-in user.
 * The PHP side checks the Supabase access token and the team role, so no secret ships in the bundle.
 * Env: VITE_GROWTH_PHP_BASE_URL. Returns the trimmed response text; throws on HTTP errors.
 */
export async function postToPhpEndpoint(file: string, body: unknown): Promise<string> {
  const baseUrl = (import.meta.env.VITE_GROWTH_PHP_BASE_URL ?? "").replace(/\/$/, "");
  if (!baseUrl) {
    throw new Error("Email is not configured. Set VITE_GROWTH_PHP_BASE_URL.");
  }

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sign in again and retry.");

  const response = await fetch(`${baseUrl}/${file}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

  const text = (await response.text()).trim();
  if (!response.ok) {
    throw new Error(text.slice(0, 300) || `Request failed (HTTP ${response.status}).`);
  }
  return text;
}
