/**
 * Gemini proxy: adds the Gemini key to a request and streams the reply back unchanged.
 * Only the key must stay off the browser; the prompt, tools and parsing are in the app
 * (src/services/growth/assistantService.ts).
 *
 * Deploy and secret: docs/DEPLOY.md
 */
import { callerClient, CORS_HEADERS, replyJson } from "../_shared/http.ts";

/** Fixed here to a free-tier model, so no caller can switch to a paid one. */
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse";
const TIMEOUT_MS = 90_000;
const MAX_BODY_LENGTH = 1_000_000;

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });

  const supabase = await callerClient(request);
  if (!supabase) return replyJson({ error: "Sign in first." }, 401);

  // Growth users only: the team except sales roles, and linked clients.
  const [team, client] = await Promise.all([
    supabase.rpc("is_delivery_team"),
    supabase.rpc("current_profile_client_id"),
  ]);
  if (team.data !== true && !client.data) return replyJson({ error: "No access." }, 403);

  const body = await request.text();
  if (body.length > MAX_BODY_LENGTH) return replyJson({ error: "Request too long." }, 413);

  try {
    const reply = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY") ?? "" },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!reply.ok) console.error("[gemini-proxy]", reply.status, (await reply.clone().text()).slice(0, 300));
    return new Response(reply.body, {
      // A bad key is our problem, not the caller's: never pass 401 on as "sign in again".
      status: reply.ok || reply.status === 429 ? reply.status : 502,
      headers: { ...CORS_HEADERS, "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[gemini-proxy]", error instanceof Error ? error.message : error);
    return replyJson({ error: "Gemini is unavailable." }, 502);
  }
});
