import { generateKeyPairSync } from "node:crypto";

import { vi } from "vitest";

import { encryptText } from "../lib/secretText";
import { fakeSupabase, ORGANISATION_ID } from "./fakeSupabase";

export const META_KEY = "META-SECRET";
export const GEMINI_KEY = "GEMINI-SECRET";
export const PAGE_KEY = "PAGE-SECRET";

// Made-up key files of service accounts, with the parts that we never use
export function makeGoogleKeyFile(client_email) {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const private_key = privateKey.export({ type: "pkcs8", format: "pem" });
  return { type: "service_account", client_email, private_key, token_uri: "https://evil.example/token" };
}
const googleKeyFile = makeGoogleKeyFile("app@example.iam.gserviceaccount.com");
export const GOOGLE_KEY = JSON.stringify(googleKeyFile);
export const GOOGLE_SECRETS = [GOOGLE_KEY, googleKeyFile.private_key.split("\n")[1], "GOOGLE-ACCESS"];

const KEYS = {
  ORGANISATION_KEYS_SECRET: "ab".repeat(32),
};

// The address of the saved keys, and the answer of the database for these two. The Gemini key is always there
export const SAVED_KEYS = "GET /rest/v1/dc_organisation_keys";
export const saveKeys = (metaKey, googleKey, organisationId = ORGANISATION_ID) => [
  200,
  {
    organisation_id: organisationId,
    meta_key: metaKey && encryptText(metaKey, organisationId),
    google_ads_key: googleKey && encryptText(googleKey, organisationId),
    gemini_key: encryptText(GEMINI_KEY, organisationId),
  },
];

// A reply of Gemini that is sent in these parts
export const geminiReply = (...parts) =>
  new Response(parts.map((part) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [part] } }] })}\n\n`).join(""));

// Stands in for Supabase, Meta, Google and Gemini. `meta(url)`, `google(query, options)`, `googleSignIn(note)` and `gemini(body, options)`
// give the answer for a call, or throw. The organisation has all keys, unless `supabase` says something else. Returns the calls each of them got. Everything is made up: no test reaches the real ones
export function fakeProviders({
  supabase = {},
  meta = () => ({ data: [] }),
  google = () => ({ results: [] }),
  googleSignIn = () => Response.json({ access_token: "GOOGLE-ACCESS" }),
  gemini = () => geminiReply({ text: "Hello" }),
} = {}) {
  for (const [name, value] of Object.entries(KEYS)) vi.stubEnv(name, value);
  const answers = { [SAVED_KEYS]: saveKeys(META_KEY, GOOGLE_KEY), ...supabase };
  const calls = { supabase: fakeSupabase(answers), meta: [], googleSignIn: [], google: [], gemini: [] };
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
    if (url.hostname === "oauth2.googleapis.com") {
      calls.googleSignIn.push(options.body);
      return googleSignIn(options.body);
    }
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
