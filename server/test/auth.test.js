import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const HOME = "http://localhost:5173/auth?form-type=login";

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
    for (const path of ["signup", "google", "password-reset"]) {
      const answer = await send("POST", `/auth/${path}`, { body, token });
      expect(answer.statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

describe("coming back from Google", () => {
  test("trades the code and its secret for a session", async () => {
    const user = { id: "1", email: "a@b.co" };
    const calls = fakeSupabase({
      "/auth/v1/token?grant_type=pkce": [200, { access_token: "a", refresh_token: "b", expires_in: 3600, user }],
    });
    const answer = await send("POST", "/auth/exchange", { body: { code: "c", code_verifier: "v" } });
    expect(answer.statusCode).toBe(200);
    expect(answer.json()).toMatchObject({ access_token: "a", refresh_token: "b" });
    expect(calls[0].body).toEqual({ auth_code: "c", code_verifier: "v" });
  });

  test("a link without the code or its secret is refused", async () => {
    const calls = fakeSupabase();
    for (const body of [{ code: "c" }, { code_verifier: "v" }]) {
      expect((await send("POST", "/auth/exchange", { body })).statusCode).toBe(400);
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
  test("the user is read from Supabase, and only with a login", async () => {
    const calls = fakeSupabase({ "/auth/v1/user": [200, { id: "1", email: "a@b.co" }] });
    expect((await send("GET", "/auth/user")).statusCode).toBe(401);
    expect(calls).toHaveLength(0);

    const answer = await send("GET", "/auth/user", { token: await makeToken() });
    expect(answer.statusCode).toBe(200);
    expect(answer.json()).toMatchObject({ id: "1", email: "a@b.co" });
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
