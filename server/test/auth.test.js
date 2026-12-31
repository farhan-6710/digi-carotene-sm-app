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
  test("count each visitor that Cloudflare names, whatever proxies the request came through", async () => {
    fakeSupabase();
    const tryLogin = (cloudflare, i) =>
      send("POST", "/auth/login", { cloudflare, address: `10.1.0.${i}`, forwarded: `10.2.0.${i}`, body: {} });
    for (let i = 0; i < 100; i += 1) await tryLogin("203.0.113.1", i);
    expect((await tryLogin("203.0.113.1", 200)).statusCode).toBe(429);
    expect((await tryLogin("203.0.113.2", 200)).statusCode).toBe(400);
  });

  test("too many sign-in tries never block renewing a login", async () => {
    fakeSupabase({ "/auth/v1/token": [200, { access_token: "a", refresh_token: "b", expires_in: 3600, user: {} }] });
    const office = { address: "10.0.0.9" };
    for (let i = 0; i < 100; i += 1) await send("POST", "/auth/login", { ...office, body: {} });
    expect((await send("POST", "/auth/login", { ...office, body: {} })).statusCode).toBe(429);

    const refresh = await send("POST", "/auth/refresh", { ...office, body: { refresh_token: "old" } });
    expect(refresh.statusCode).toBe(200);
  });
});

describe("tries for one email", () => {
  const SESSION = [200, { access_token: "a", refresh_token: "b", expires_in: 3600, user: {} }];
  const WRONG = [400, { error_code: "invalid_credentials", msg: "Invalid login credentials" }];

  // Signs in with a right or a wrong password, each time from another address
  let visitor = 0;
  async function tryLogin(email, answer) {
    visitor += 1;
    const calls = fakeSupabase({ "/auth/v1/token": answer });
    const { statusCode } = await send("POST", "/auth/login", { cloudflare: `198.51.100.${visitor}`, body: { email, password: "x" } });
    return { statusCode, calls };
  }

  test("after 10 wrong ones the email has to wait, from any address and however it is written", async () => {
    for (let i = 0; i < 10; i += 1) expect((await tryLogin("wrong@b.co", WRONG)).statusCode).toBe(400);
    for (const email of ["wrong@b.co", " Wrong@B.co "]) {
      const { statusCode, calls } = await tryLogin(email, SESSION);
      expect(statusCode).toBe(429);
      expect(calls).toHaveLength(0);
    }
    expect((await tryLogin("other@b.co", SESSION)).statusCode).toBe(200);
  });

  test("the right password works after 9 wrong ones, and does not count", async () => {
    for (let i = 0; i < 9; i += 1) await tryLogin("right@b.co", WRONG);
    for (let i = 0; i < 3; i += 1) expect((await tryLogin("right@b.co", SESSION)).statusCode).toBe(200);
    expect((await tryLogin("right@b.co", WRONG)).statusCode).toBe(400);
    expect((await tryLogin("right@b.co", SESSION)).statusCode).toBe(429);
  });

  test("a missing email or one that is no text is refused, and never counts", async () => {
    for (const email of [undefined, null, "", "  ", 5, {}, ["right@b.co"]]) {
      for (let i = 0; i < 11; i += 1) expect((await tryLogin(email, SESSION)).statusCode).toBe(400);
    }
  });

  test("Supabase gets the email as the limit counts it", async () => {
    const { calls } = await tryLogin(" Asha@B.co ", SESSION);
    expect(calls[0].body.email).toBe("asha@b.co");
  });
});

describe("signed-in actions", () => {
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
