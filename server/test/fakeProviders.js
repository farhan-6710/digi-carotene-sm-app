import { vi } from "vitest";

import { fakeSupabase } from "./fakeSupabase";

export const META_KEY = "META-SECRET";
export const GEMINI_KEY = "GEMINI-SECRET";
export const PAGE_KEY = "PAGE-SECRET";
export const GOOGLE_SECRETS = ["GOOGLE-CLIENT-SECRET", "GOOGLE-REFRESH-SECRET", "GOOGLE-DEV-SECRET", "GOOGLE-ACCESS"];

const KEYS = {
  GEMINI_API_KEY: GEMINI_KEY,
  META_SYSTEM_USER_TOKEN: META_KEY,
  GOOGLE_OAUTH_CLIENT_ID: "google-client",
  GOOGLE_OAUTH_CLIENT_SECRET: "GOOGLE-CLIENT-SECRET",
  GOOGLE_OAUTH_REFRESH_TOKEN: "GOOGLE-REFRESH-SECRET",
  GOOGLE_ADS_DEVELOPER_TOKEN: "GOOGLE-DEV-SECRET",
};

// A reply of Gemini that is sent in these parts
export const geminiReply = (...parts) =>
  new Response(parts.map((part) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [part] } }] })}\n\n`).join(""));

// Stands in for Supabase, Meta, Google and Gemini. `meta(url)`, `google(query, options)` and `gemini(body, options)`
// give the answer for a call, or throw. Returns the calls each of them got. Everything is made up: no test reaches the real ones
export function fakeProviders({
  supabase = {},
  meta = () => ({ data: [] }),
  google = () => ({ results: [] }),
  gemini = () => geminiReply({ text: "Hello" }),
} = {}) {
  for (const [name, value] of Object.entries(KEYS)) vi.stubEnv(name, value);
  const calls = { supabase: fakeSupabase(supabase), meta: [], google: [], gemini: [] };
  const callSupabase = fetch;

  vi.stubGlobal("fetch", async (input, options = {}) => {
    options.signal?.throwIfAborted();
    const url = new URL(input);
    if (url.hostname === "graph.facebook.com") {
      calls.meta.push(url);
      return Response.json(await meta(url));
    }
    if (url.hostname === "generativelanguage.googleapis.com") {
      const body = JSON.parse(options.body);
      calls.gemini.push({ url: String(url), body, headers: options.headers });
      return gemini(body, options);
    }
    if (url.hostname === "oauth2.googleapis.com") return Response.json({ access_token: "GOOGLE-ACCESS" });
    if (url.hostname === "googleads.googleapis.com") {
      const { query, pageToken } = JSON.parse(options.body);
      calls.google.push({ url, query, pageToken, headers: options.headers });
      const answer = await google(query, pageToken);
      return Response.json(answer, { status: answer.error ? 400 : 200 });
    }
    return callSupabase(input, options);
  });
  return calls;
}

// The lines of a reply that was sent in parts
export const readLines = (response) =>
  response.body
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));

export const lastLine = (response) => readLines(response).at(-1);

// The calls that change something in the database
export const writes = (calls) => calls.supabase.filter(({ method, path }) => method !== "GET" && !path.includes("/rpc/"));
