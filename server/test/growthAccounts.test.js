import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const CLIENT_ID = "6f1c1d5e-0000-4000-8000-0000000000c1";
const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const sentBody = (calls) => calls.find((call) => call.method === "PATCH").body;

const ORGANIC = { platform: "instagram", account_name: " Shop ", account_id: " 178 ", client_id: CLIENT_ID };
const META = { platform: "meta_ads", account_name: "Shop ads", ad_account_id: "123", client_id: CLIENT_ID };
const GOOGLE = { ...META, platform: "google_ads", ad_account_id: "123-456-7890", manager_id: "987 654-3210" };

const saved = {
  "PATCH /rest/v1/growth_": [200, { id: ID }],
  "/rest/v1/clients": [200, { client_name: "Acme" }],
};
const putAd = (body) => send("PUT", `/growth/ad-accounts/${ID}`, { token, body });

describe.each(["organic-accounts", "ad-accounts"])("%s", (path) => {
  const body = path === "ad-accounts" ? META : ORGANIC;

  test("nobody gets in without a login", async () => {
    const calls = fakeSupabase();
    for (const [method, url] of [["GET", `/growth/${path}`], ["PUT", `/growth/${path}/${ID}`], ["DELETE", `/growth/${path}/${ID}`]]) {
      expect((await send(method, url, { body })).statusCode).toBe(401);
    }
    expect(calls).toHaveLength(0);
  });

  test("lists what the database lets this user see, oldest first", async () => {
    const calls = fakeSupabase({ "/rest/v1/growth_": [200, [{ id: ID }]] });
    expect((await send("GET", `/growth/${path}`, { token })).json()).toEqual([{ id: ID }]);
    expect(params(calls[0]).get("order")).toBe("created_at.asc,id.asc");
    expect(params(calls[0]).has("client_id")).toBe(false);
  });

  test("a client in the address only narrows the list", async () => {
    const calls = fakeSupabase({ "/rest/v1/growth_": [200, []] });
    await send("GET", `/growth/${path}?client_id=${CLIENT_ID}`, { token });
    expect(params(calls[0]).get("client_id")).toBe(`eq.${CLIENT_ID}`);
    expect((await send("GET", `/growth/${path}?client_id=mine`, { token })).statusCode).toBe(400);
  });

  test("changing or removing nothing is a 404, such as for a client", async () => {
    fakeSupabase({ "PATCH /rest/v1/growth_": [200, []], "DELETE /rest/v1/growth_": [200, []], "/rest/v1/clients": [200, []] });
    expect((await send("PUT", `/growth/${path}/${ID}`, { token, body })).statusCode).toBe(404);
    expect((await send("DELETE", `/growth/${path}/${ID}`, { token })).statusCode).toBe(404);
    expect((await send("DELETE", `/growth/${path}/broken`, { token })).statusCode).toBe(404);
  });

  test("removes an account", async () => {
    const calls = fakeSupabase({ "DELETE /rest/v1/growth_": [200, [{ id: ID }]] });
    expect((await send("DELETE", `/growth/${path}/${ID}`, { token })).json()).toEqual({ success: true });
    expect(params(calls[0]).get("id")).toBe(`eq.${ID}`);
  });

  test("the name, the id and a known platform are required", async () => {
    const calls = fakeSupabase();
    const idColumn = path === "ad-accounts" ? "ad_account_id" : "account_id";
    for (const wrong of [{ platform: "tiktok" }, { account_name: " " }, { [idColumn]: "" }, { client_id: "Acme" }]) {
      const answer = await send("PUT", `/growth/${path}/${ID}`, { token, body: { ...body, ...wrong } });
      expect(answer.statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

describe("changing an organic account", () => {
  const put = (body) => send("PUT", `/growth/organic-accounts/${ID}`, { token, body });

  test("saves trimmed values, and no client as null", async () => {
    const calls = fakeSupabase(saved);
    expect((await put({ ...ORGANIC, client_id: "" })).statusCode).toBe(200);
    expect(sentBody(calls)).toEqual({ platform: "instagram", account_name: "Shop", account_id: "178", client_id: null });
  });

  test("an id that is in use gets a clear message", async () => {
    fakeSupabase({ "PATCH /rest/v1/growth_": [409, { code: "23505", message: "duplicate key" }] });
    const answer = await put(ORGANIC);
    expect([answer.statusCode, answer.json().error]).toEqual([409, "This account is already connected."]);
  });
});

describe("changing an ad account", () => {
  test("a Meta id gets act_ when it is missing, once", async () => {
    for (const ad_account_id of ["123", "act_123", " act_123 "]) {
      const calls = fakeSupabase(saved);
      await putAd({ ...META, ad_account_id });
      expect(sentBody(calls).ad_account_id).toBe("act_123");
    }
  });

  test("Google ids lose their dashes, and only Google saves a manager", async () => {
    const googleCalls = fakeSupabase(saved);
    await putAd(GOOGLE);
    expect(sentBody(googleCalls)).toMatchObject({ ad_account_id: "1234567890", manager_id: "9876543210" });

    const metaCalls = fakeSupabase(saved);
    await putAd({ ...META, manager_id: "987" });
    expect(sentBody(metaCalls)).not.toHaveProperty("manager_id");
    expect((await putAd({ ...GOOGLE, manager_id: "" })).statusCode).toBe(400);
  });

  test("an empty currency becomes INR", async () => {
    const calls = fakeSupabase(saved);
    await putAd({ ...META, currency_code: " " });
    expect(sentBody(calls).currency_code).toBe("INR");
  });

  test("the client name follows the client, and is empty without one", async () => {
    const calls = fakeSupabase(saved);
    await putAd({ ...META, client_name: "Someone else" });
    expect(sentBody(calls)).toMatchObject({ client_id: CLIENT_ID, client_name: "Acme" });

    const callsWithout = fakeSupabase(saved);
    await putAd({ ...META, client_id: "" });
    expect(sentBody(callsWithout)).toMatchObject({ client_id: null, client_name: "" });
  });

  test("the same client keeps its stored name, also when the editor may not see that client", async () => {
    const calls = fakeSupabase({
      "GET /rest/v1/growth_ad_accounts": [200, { client_id: CLIENT_ID }],
      "PATCH /rest/v1/growth_": [200, { id: ID }],
      "/rest/v1/clients": [200, []],
    });
    expect((await putAd(META)).statusCode).toBe(200);
    expect(sentBody(calls)).toMatchObject({ client_id: CLIENT_ID });
    expect(sentBody(calls)).not.toHaveProperty("client_name");
  });

  test("an id that is in use gets the message of its platform", async () => {
    fakeSupabase({ ...saved, "PATCH /rest/v1/growth_": [409, { code: "23505", message: "duplicate key" }] });
    expect((await putAd(META)).json().error).toBe("This ad account is already connected.");
    expect((await putAd(GOOGLE)).json().error).toBe("This Google ad account is already connected.");
  });
});
