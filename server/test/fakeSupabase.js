import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { vi } from "vitest";

export const USER_ID = "6f1c1d5e-0000-4000-8000-000000000001";

// The organisation of the signed-in user
export const ORGANISATION_ID = "6f1c1d5e-0000-4000-8000-0000000000f0";
const ORGANISATION_NAME = "Sunrise & Co Media";

// Nearly every change asks for the id, and every email for the name. So both have an answer already, and are not in the
// calls, unless a test gives an answer of its own with the same address
const ORGANISATION = {
  "/rest/v1/rpc/dc_current_organisation_id": ORGANISATION_ID,
  "/rest/v1/dc_organisations?select=organisation_name": { organisation_name: ORGANISATION_NAME },
};

// Most addresses are only for the team and ask who is there. So a login is in the team, without a role, and that call is
// not in the calls either, unless a test answers "/rest/v1/dc_profiles" itself
const PROFILES = "/rest/v1/dc_profiles";
const TEAM_LOGIN = { team_member_id: null, team_members: { id: USER_ID, role: null } };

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
    if (path in ORGANISATION && !(path in answers)) return Response.json(ORGANISATION[path]);

    if (path.startsWith(PROFILES) && !Object.keys(answers).some((start) => start.includes(PROFILES))) {
      return Response.json(TEAM_LOGIN);
    }

    // Everything we send is JSON, except a file
    const body = typeof options.body === "string" ? JSON.parse(options.body) : (options.body ?? null);
    calls.push({ method: options.method, path, body, headers: new Headers(options.headers) });
    const isMatch = (start) => path.startsWith(start) || `${options.method} ${path}`.startsWith(start);
    const [status, answer, headers] = answers[Object.keys(answers).find(isMatch)] ?? [200, {}];
    return Response.json(answer, { status, headers });
  });
  return calls;
}
