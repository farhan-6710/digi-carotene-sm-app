import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const HOME = "http://localhost:5173/auth?form-type=login";
const PROFILES = "/rest/v1/profiles";

describe("sign-in", () => {
  test("a wrong password gives Supabase's own text", async () => {
    fakeSupabase({
      "/auth/v1/token": [400, { error_code: "invalid_credentials", msg: "Invalid login credentials" }],
    });
    const answer = await send("POST", "/auth/login", { body: { email: "a@b.co", password: "wrong" } });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error: "Invalid login credentials" });
  });

  test("only Google gets a code challenge, so email links work on another device", async () => {
    const calls = fakeSupabase({ "/auth/v1/recover": [200, {}], "/auth/v1/signup": [200, { id: "1" }] });
    const person = { full_name: "A", email: "a@b.co", password: "secret1", redirect_to: HOME };
    await send("POST", "/auth/signup", { body: person });
    await send("POST", "/auth/password-reset", { body: person });
    expect(calls).toHaveLength(2);
    expect(JSON.stringify(calls)).not.toContain("code_challenge");

    const google = (await send("POST", "/auth/google", { body: person })).json();
    expect(google.url).toContain("code_challenge=");
    expect(google.url).toContain("prompt=select_account");
  });

  test("links may only return to our own app", async () => {
    const calls = fakeSupabase();
    const token = await makeToken();
    const body = { full_name: "A", email: "a@b.co", password: "secret1", redirect_to: "https://example.com" };
    for (const path of ["signup", "google", "password-reset", "invite"]) {
      const answer = await send("POST", `/auth/${path}`, { body, token });
      expect(answer.statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

describe("rate limits", () => {
  test("too many sign-in tries never block renewing a login", async () => {
    fakeSupabase({ "/auth/v1/token": [200, { access_token: "a", refresh_token: "b", expires_in: 3600, user: {} }] });
    const office = { address: "10.0.0.9" };
    for (let i = 0; i < 100; i += 1) await send("POST", "/auth/login", { ...office, body: {} });
    expect((await send("POST", "/auth/login", { ...office, body: {} })).statusCode).toBe(429);

    const refresh = await send("POST", "/auth/refresh", { ...office, body: { refresh_token: "old" } });
    expect(refresh.statusCode).toBe(200);
  });
});

describe("signed-in actions", () => {
  test("only the team may send an invite", async () => {
    const token = await makeToken();
    const body = { email: "Client@Brand.co ", redirect_to: HOME };

    const calls = fakeSupabase({ [PROFILES]: [200, [{ role: "client", team_member_id: null }]] });
    expect((await send("POST", "/auth/invite", { token, body })).statusCode).toBe(403);
    expect(calls.some((call) => call.path.startsWith("/auth/v1/otp"))).toBe(false);

    const teamCalls = fakeSupabase({ [PROFILES]: [200, [{ role: "team", team_member_id: "1" }]] });
    expect((await send("POST", "/auth/invite", { token, body })).statusCode).toBe(200);
    expect(teamCalls.at(-1).body).toEqual({ email: "client@brand.co", create_user: true });
  });

  test("a password stays when it is the only way to sign in", async () => {
    const calls = fakeSupabase({ "/auth/v1/user": [200, { identities: [{ provider: "email" }] }] });
    const answer = await send("DELETE", "/auth/password", { token: await makeToken() });
    expect(answer.statusCode).toBe(409);
    expect(calls).toHaveLength(1);
  });

  test("signing out ends the login everywhere, and works when it has already ended", async () => {
    const calls = fakeSupabase({ "/auth/v1/logout": [403, { error_code: "session_not_found" }] });
    const answer = await send("POST", "/auth/logout", { token: await makeToken() });
    expect(answer.statusCode).toBe(200);
    expect(calls[0].path).toBe("/auth/v1/logout?scope=global");
  });

  test("a refusal that is not an ended login does not sign the user out", async () => {
    fakeSupabase({ "/auth/v1/user": [401, { error_code: "insufficient_aal", msg: "AAL2 session is required" }] });
    const answer = await send("PUT", "/auth/password", { token: await makeToken(), body: { password: "secret1" } });
    expect(answer.statusCode).toBe(403);
  });
});
