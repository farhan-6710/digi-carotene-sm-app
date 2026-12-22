import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send, USER_ID } from "./testApp";

const NOTIFICATIONS = "/rest/v1/notifications";
const PROFILES = "/rest/v1/profiles";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER = "6f1c1d5e-0000-4000-8000-0000000000a2";
const ID = "6f1c1d5e-0000-4000-8000-0000000000b1";
const TASK_ID = "6f1c1d5e-0000-4000-8000-0000000000d1";
const NEW_TASK = {
  recipient_team_member_id: OTHER,
  notification_type: "task",
  title: "New task",
  message: "Asha raised “Reel”.",
  related_id: TASK_ID,
};

const token = await makeToken();
const signedInAs = (team_member_id) => ({ [PROFILES]: [200, [{ team_member_id }]] });
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the unread notifications", () => {
  test("are only the signed-in member's own, one query per type, newest first", async () => {
    const calls = fakeSupabase({
      ...signedInAs(ME),
      [NOTIFICATIONS]: [200, [{ id: "old", created_at: "2026-01-01" }, { id: "new", created_at: "2026-02-01" }]],
    });
    const answer = await send("GET", `/notifications?recipient_team_member_id=${OTHER}`, { token });

    expect(params(calls[0]).get("id")).toBe(`eq.${USER_ID}`);
    const asked = calls.slice(1).map(params);
    expect(asked.map((query) => query.get("notification_type"))).toEqual([
      "eq.approval",
      "eq.post_digest",
      "eq.task",
      "eq.task_digest",
    ]);
    for (const query of asked) {
      expect(query.get("recipient_team_member_id")).toBe(`eq.${ME}`);
      expect(query.get("status")).toBe("eq.unread");
    }
    expect(answer.json().map((row) => row.id)).toEqual([...Array(4).fill("new"), ...Array(4).fill("old")]);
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
    expect(params(calls[1]).get("notification_type")).toBe("in.(post_digest,task,task_digest)");
  });

  test("is an error, not 0, when the database fails", async () => {
    fakeSupabase({ ...signedInAs(ME), [NOTIFICATIONS]: [500, { code: "XX000", message: "boom" }] });
    expect((await send("GET", "/notifications/count", { token })).statusCode).toBe(500);
  });
});

describe("creating notifications", () => {
  test("saves the known columns as unread, for others too, without reading them back", async () => {
    const calls = fakeSupabase({ [NOTIFICATIONS]: [201, null] });
    const body = [{ ...NEW_TASK, status: "read", id: ID }, { ...NEW_TASK, recipient_team_member_id: ME, related_id: undefined }];
    const answer = await send("POST", "/notifications", { token, body });
    expect(answer.statusCode).toBe(201);
    expect(calls).toHaveLength(1);
    expect(calls[0].body).toEqual([
      { ...NEW_TASK, status: "unread" },
      { ...NEW_TASK, recipient_team_member_id: ME, related_id: null, status: "unread" },
    ]);
    expect(params(calls[0]).has("select")).toBe(false);
  });

  test("cuts a long text instead of refusing it, because the task is already saved", async () => {
    const calls = fakeSupabase({ [NOTIFICATIONS]: [201, null] });
    const answer = await send("POST", "/notifications", { token, body: [{ ...NEW_TASK, message: "a".repeat(5000) }] });
    expect(answer.statusCode).toBe(201);
    expect(calls[0].body[0].message).toHaveLength(2000);
  });

  test("refuses other types, broken ids, empty texts and too many rows", async () => {
    const calls = fakeSupabase();
    const bodies = [
      {},
      [],
      [null],
      [{ ...NEW_TASK, notification_type: "lead_assigned" }],
      [{ ...NEW_TASK, recipient_team_member_id: "me" }],
      [{ ...NEW_TASK, related_id: "task" }],
      [{ ...NEW_TASK, title: " " }],
      [NEW_TASK, { ...NEW_TASK, message: null }],
      Array(501).fill(NEW_TASK),
    ];
    for (const body of bodies) {
      expect((await send("POST", "/notifications", { token, body })).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

describe("marking as read", () => {
  test("touches only unread rows, sets when, and is fine when nothing was left to mark", async () => {
    const calls = fakeSupabase({ [NOTIFICATIONS]: [200, null] });
    for (const [address, column, id] of [
      [`/notifications/${ID}`, "id", ID],
      [`/notifications/related/${TASK_ID}`, "related_id", TASK_ID],
    ]) {
      const answer = await send("PUT", address, { token });
      expect(answer.statusCode).toBe(200);

      const call = calls.pop();
      expect(call.method).toBe("PATCH");
      expect(params(call).get(column)).toBe(`eq.${id}`);
      expect(params(call).get("status")).toBe("eq.unread");
      expect(params(call).has("recipient_team_member_id")).toBe(false);
      expect(call.body).toEqual({ status: "read", read_at: expect.any(String) });
    }
  });

  test("is a 404 for a broken id, without asking the database", async () => {
    const calls = fakeSupabase();
    for (const address of ["/notifications/abc", "/notifications/related/abc"]) {
      expect((await send("PUT", address, { token })).statusCode).toBe(404);
    }
    expect(calls).toHaveLength(0);
  });
});

test("the notifications need a login", async () => {
  fakeSupabase();
  for (const address of ["/notifications", "/notifications/count"]) {
    expect((await send("GET", address)).statusCode).toBe(401);
  }
});
