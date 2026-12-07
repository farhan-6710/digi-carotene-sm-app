/**
 * Digi Carotene Growth assistant (Pulse): one streamed Gemini turn for the signed-in user.
 * The Gemini key, system instructions and tool list stay here; the browser sends the
 * conversation, runs tool calls with its own Supabase session, and calls again.
 * Reply is NDJSON: `text` events, then `done` with the full turn, or `error`.
 *
 * Deploy:  supabase functions deploy assistant
 * Secret:  supabase secrets set --env-file supabase/functions/.env
 */
import { createClient } from "jsr:@supabase/supabase-js@2";

import { buildAssistantInstructions } from "./assistantInstructions.ts";
import { streamTurn } from "./gemini.ts";
import { friendlyError, parseBody, type StreamEvent } from "./request.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: Record<string, unknown>, status: number): Response {
  return Response.json(body, {
    status,
    headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (request.method !== "POST") {
    return reply({ ok: false, error: "Method not allowed." }, 405);
  }

  const authorization = request.headers.get("Authorization");
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authorization ?? "" } } },
  );
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return reply({ ok: false, error: "Sign in again to use the assistant." }, 401);
  }

  const body = parseBody(await request.json().catch(() => null));
  if (!body) return reply({ ok: false, error: "Invalid request." }, 400);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: StreamEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const content = await streamTurn(
          buildAssistantInstructions(body.context),
          body.contents,
          (text) => send({ type: "text", text }),
        );
        send({ type: "done", content });
      } catch (error) {
        send({ type: "error", error: friendlyError(error) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
});
