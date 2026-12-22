import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { vi } from "vitest";

export const USER_ID = "6f1c1d5e-0000-4000-8000-000000000001";

// Supabase's signing key, made for this test run
const { publicKey, privateKey } = await generateKeyPair("ES256");
const publicJwk = { ...(await exportJWK(publicKey)), kid: "test", alg: "ES256" };

// A login token as Supabase signs them. Pass `key` or `expires` to make a bad one
export function makeToken({ key = privateKey, expires = "1h", email, userId = USER_ID } = {}) {
  return new SignJWT({ role: "authenticated", email })
    .setProtectedHeader({ alg: "ES256", kid: "test" })
    .setSubject(userId)
    .setIssuer(`${process.env.SUPABASE_URL}/auth/v1`)
    .setAudience("authenticated")
    .setExpirationTime(expires)
    .sign(key);
}

// Stands in for Supabase and returns the calls it got. `answers`: "/path" or "METHOD /path" to [status, body, headers]
export function fakeSupabase(answers = {}) {
  const calls = [];
  vi.stubGlobal("fetch", async (input, options = {}) => {
    const { pathname, search } = new URL(input);
    if (pathname.endsWith("/jwks.json")) return Response.json({ keys: [publicJwk] });

    const path = pathname + search;
    calls.push({ method: options.method, path, body: options.body ? JSON.parse(options.body) : null });
    const isMatch = (start) => path.startsWith(start) || `${options.method} ${path}`.startsWith(start);
    const [status, body, headers] = answers[Object.keys(answers).find(isMatch)] ?? [200, {}];
    return Response.json(body, { status, headers });
  });
  return calls;
}
