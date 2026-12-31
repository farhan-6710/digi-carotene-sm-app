import { beforeEach, describe, expect, test, vi } from "vitest";

import { catchMessages } from "./catchMessages";
import { fakeSupabase, makeToken, send } from "./testApp";

const LIST = "/rest/v1/rpc/dc_fetch_organisations";
const PAUSE = "/rest/v1/rpc/dc_set_organisation_active";
const ID = "6f1c1d5e-0000-4000-8000-0000000000c1";
const STATUS = `/organisations/${ID}/status`;
const NOT_FOUND = { error: "This address does not exist." };
const ROW = {
  id: ID, organisation_name: "Sunrise Media", email: null, created_at: "2026-12-01T10:00:00Z", is_active: true, member_count: 3, client_count: 8,
};

const token = await makeToken();
let readMessages;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  readMessages = catchMessages();
});

test("every address needs a login", async () => {
  const calls = fakeSupabase();
  for (const [method, address] of [["GET", "/organisations"], ["PUT", STATUS]]) {
    expect((await send(method, address)).statusCode).toBe(401);
  }
  expect(calls).toHaveLength(0);
});

describe("the owner of the app", () => {
  test("gets the list as the database gives it", async () => {
    fakeSupabase({ [LIST]: [200, [ROW]] });
    expect((await send("GET", "/organisations", { token })).json()).toEqual([ROW]);
  });

  test("pauses and opens one, and only its own people hear it", async () => {
    for (const is_active of [false, true]) {
      const calls = fakeSupabase({ [PAUSE]: [200, true] });
      const answer = await send("PUT", STATUS, { token, body: { is_active, task_prefix: "X" } });
      expect([answer.statusCode, answer.json()]).toEqual([200, { success: true }]);
      expect(calls.map((call) => call.body)).toEqual([{ p_organisation_id: ID, p_is_active: is_active }]);
      expect(await readMessages()).toEqual([[ID, "roles-changed"]]);
    }
  });

  test("is told why the database refuses the own one", async () => {
    const message = "You can't pause your own organisation.";
    fakeSupabase({ [PAUSE]: [400, { code: "P0001", message, details: null }] });
    const answer = await send("PUT", STATUS, { token, body: { is_active: false } });
    expect([answer.statusCode, answer.json()]).toEqual([400, { error: message }]);
  });

  test("has to say if it is active", async () => {
    const calls = fakeSupabase();
    for (const is_active of [undefined, null, "false", 0]) {
      expect((await send("PUT", STATUS, { token, body: { is_active } })).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

test("for everyone else the addresses do not exist, and nobody hears anything", async () => {
  fakeSupabase({ [LIST]: [200, []], [PAUSE]: [200, false] });
  for (const [method, address] of [["GET", "/organisations"], ["PUT", STATUS]]) {
    const answer = await send(method, address, { token, body: { is_active: false } });
    expect([answer.statusCode, answer.json()]).toEqual([404, NOT_FOUND]);
  }
  expect(await readMessages()).toEqual([]);
});
