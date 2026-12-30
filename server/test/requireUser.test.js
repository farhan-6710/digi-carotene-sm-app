import { generateKeyPair } from "jose";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { requireUser } from "../lib/login/requireUser";
import { fakeSupabase, makeToken, USER_ID } from "./testApp";

// Runs requireUser for one request and returns what it did
async function check(authorization) {
  const res = { locals: {}, status: vi.fn(() => res), json: vi.fn() };
  const next = vi.fn();
  await requireUser({ headers: { authorization } }, res, next);
  return { res, next };
}

describe("requireUser", () => {
  beforeEach(() => fakeSupabase());

  test("refuses a request without a token", async () => {
    const { res, next } = await check(undefined);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("refuses a token that is not a token, is signed by someone else, or has ended", async () => {
    const stranger = await generateKeyPair("ES256");
    const badTokens = [
      "nonsense",
      await makeToken({ key: stranger.privateKey }),
      await makeToken({ expires: new Date(Date.now() - 60_000) }),
    ];
    for (const token of badTokens) {
      const { res, next } = await check(`Bearer ${token}`);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    }
  });

  test("lets a good token through with the user's id and their own Supabase client", async () => {
    const token = await makeToken();
    const { res, next } = await check(`Bearer ${token}`);
    expect(next).toHaveBeenCalledOnce();
    expect(res.locals).toMatchObject({ userId: USER_ID, token });
    expect(res.locals.supabase.from).toBeTypeOf("function");
  });

  test("does not call a good login ended when Supabase's keys cannot be loaded", async () => {
    vi.resetModules(); // forget the keys that were loaded before
    const { requireUser: freshRequireUser } = await import("../lib/login/requireUser");
    vi.stubGlobal("fetch", async () => new Response("down", { status: 503 }));
    const request = { headers: { authorization: `Bearer ${await makeToken()}` } };
    await expect(freshRequireUser(request, { locals: {} }, vi.fn())).rejects.toThrow();
  });
});
