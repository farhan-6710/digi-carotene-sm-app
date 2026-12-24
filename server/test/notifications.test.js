import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send, USER_ID } from "./testApp";

const NOTIFICATIONS = "/rest/v1/dc_notifications";
const PROFILES = "/rest/v1/dc_profiles";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER = "6f1c1d5e-0000-4000-8000-0000000000a2";
const ID = "6f1c1d5e-0000-4000-8000-0000000000b1";

const token = await makeToken();
const signedInAs = (team_member_id) => ({ [PROFILES]: [200, [{ team_member_id }]] });
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the notifications", () => {
  test("are only the signed-in member's own: all unread, the latest read, newest first", async () => {
    const calls = fakeSupabase({
      ...signedInAs(ME),
      [NOTIFICATIONS]: [200, [{ id: "old", created_at: "2026-01-01" }, { id: "new", created_at: "2026-02-01" }]],
    });
    const answer = await send("GET", `/notifications?recipient_team_member_id=${OTHER}`, { token });

    expect(params(calls[0]).get("id")).toBe(`eq.${USER_ID}`);
    const asked = calls.slice(1).map(params);
    expect(asked.map((query) => [query.get("status"), query.get("limit")])).toEqual([
      ["eq.unread", "1000"],
      ["eq.read", "30"],
    ]);
    for (const query of asked) {
      expect(query.get("recipient_team_member_id")).toBe(`eq.${ME}`);
      expect(query.get("notification_type")).toBe("in.(task,task_digest,lead_assigned)");
    }
    expect(answer.json().map((row) => row.id)).toEqual(["new", "new", "old", "old"]);
  });

  test("are an empty list and a count of 0 for someone who is not in the team", async () => {
    const calls = fakeSupabase(signedInAs(null));
    expect((await send("GET", "/notifications", { token })).json()).toEqual([]);
    expect((await send("GET", "/notifications/count", { token })).json()).toEqual({ count: 0 });
    expect(calls.every((call) => call.path.startsWith(PROFILES))).toBe(true);
  });
});

describe("the count for the bell", () => {
  test("is right above 1,000, only the member's own, and leaves out approvals", async () => {
    const calls = fakeSupabase({ ...signedInAs(ME), [NOTIFICATIONS]: [200, null, { "content-range": "*/1234" }] });
    const answer = await send("GET", "/notifications/count", { token });
    expect(answer.json()).toEqual({ count: 1234 });
    expect(calls[1].method).toBe("HEAD");
    expect(params(calls[1]).get("recipient_team_member_id")).toBe(`eq.${ME}`);
    expect(params(calls[1]).get("status")).toBe("eq.unread");
    expect(params(calls[1]).get("notification_type")).toBe("in.(task,task_digest,lead_assigned)");
  });

  test("is an error, not 0, when the database fails", async () => {
    fakeSupabase({ ...signedInAs(ME), [NOTIFICATIONS]: [500, { code: "XX000", message: "boom" }] });
    expect((await send("GET", "/notifications/count", { token })).statusCode).toBe(500);
  });
});

describe("marking as read", () => {
  test("touches only the unread row, sets when, and is fine when nothing was left to mark", async () => {
    const calls = fakeSupabase({ [NOTIFICATIONS]: [200, null] });
    const answer = await send("PUT", `/notifications/${ID}`, { token });
    expect(answer.statusCode).toBe(200);

    const [call] = calls;
    expect(call.method).toBe("PATCH");
    expect(params(call).get("id")).toBe(`eq.${ID}`);
    expect(params(call).get("status")).toBe("eq.unread");
    expect(params(call).has("recipient_team_member_id")).toBe(false);
    expect(call.body).toEqual({ status: "read", read_at: expect.any(String) });
  });

  test("is a 404 for a broken id, without asking the database", async () => {
    const calls = fakeSupabase();
    expect((await send("PUT", "/notifications/abc", { token })).statusCode).toBe(404);
    expect(calls).toHaveLength(0);
  });
});

test("the notifications need a login", async () => {
  fakeSupabase();
  for (const address of ["/notifications", "/notifications/count"]) {
    expect((await send("GET", address)).statusCode).toBe(401);
  }
});
