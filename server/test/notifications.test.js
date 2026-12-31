import { beforeEach, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, CLIENT, TASK, LEAD, ROW] = ["a1", "a2", "c1", "b1", "d1", "e1"].map(id);
const PROFILES = "/rest/v1/dc_profiles";
const NOTIFICATIONS = "/rest/v1/dc_notifications";

const EMPTY = {
  id: ROW, text: null, count: 1, read_at: null, created_at: "2026-12-24T10:00:00Z",
  actor_team_member: null, actor_client: null, task: null, lead: null, comment: null, plan: null, shoot: null,
};
const asha = { id: ASHA, member_name: "Asha" };
const reel = { id: TASK, key: "DC-1", title: "Reel" };

const token = await makeToken();
const me = { [PROFILES]: [200, { team_member_id: ME }] };
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

// Answers the unread rows for one query and the read ones for the other
function fakeRows(unread, read) {
  const calls = fakeSupabase({ ...me, [NOTIFICATIONS]: [200, unread] });
  const answer = globalThis.fetch;
  vi.stubGlobal("fetch", async (input, options) => {
    const response = await answer(input, options);
    return String(input).includes("read_at=not.is.null") ? Response.json(read) : response;
  });
  return calls;
}

test("the list has every unread one and the latest that were read, newest first", async () => {
  const old = { ...EMPTY, id: id("e2"), type: "task_unblocked", task: reel, created_at: "2026-12-01T10:00:00Z" };
  const read = { ...EMPTY, id: id("e3"), type: "task_unblocked", task: reel, read_at: "2026-12-20T11:00:00Z", created_at: "2026-12-20T10:00:00Z" };
  const calls = fakeRows([{ ...EMPTY, type: "task_assigned", actor_team_member: asha, task: reel }, old], [read]);

  const answer = await send("GET", "/notifications", { token });
  expect(answer.json().map((row) => row.id)).toEqual([ROW, read.id, old.id]);
  const lists = calls.filter((call) => call.path.startsWith(NOTIFICATIONS));
  expect(lists.map((call) => params(call).get("read_at"))).toEqual(["is.null", "not.is.null"]);
  expect(params(lists[1]).get("limit")).toBe("50");
});

test("each row says who did it, what it is about, and the comment or the reason", async () => {
  fakeRows(
    [
      { ...EMPTY, type: "mention", actor_team_member: asha, task: reel, comment: { body: "Look" } },
      { ...EMPTY, type: "reply", actor_client: { id: CLIENT, client_name: "Acme" }, task: reel, comment: { body: "Yes" } },
      { ...EMPTY, type: "task_blocked", actor_team_member: asha, task: reel, text: "No files" },
      { ...EMPTY, type: "task_unblocked", task: reel },
      { ...EMPTY, type: "lead_assigned", actor_team_member: asha, lead: { id: LEAD, name: "Dental" } },
      { ...EMPTY, type: "lead_assigned", actor_team_member: asha, count: 12 },
    ],
    [],
  );
  const target = { type: "task", id: TASK, key: "DC-1", label: "Reel" };
  const actor = { id: ASHA, name: "Asha" };
  const rows = (await send("GET", "/notifications", { token })).json();
  expect(rows[0]).toEqual({
    id: ROW, type: "mention", actor, target, text: "Look", count: 1, read_at: null, created_at: EMPTY.created_at,
  });
  expect(rows.slice(1)).toMatchObject([
    { type: "reply", actor: { id: CLIENT, name: "Acme" }, text: "Yes" },
    { type: "task_blocked", text: "No files" },
    { type: "task_unblocked", actor: null, target, text: null },
    { type: "lead_assigned", target: { type: "lead", id: LEAD, label: "Dental" } },
    { type: "lead_assigned", target: { type: "leads" }, count: 12 },
  ]);
});

test("a client gets the title of a task without its key", async () => {
  fakeRows([{ ...EMPTY, type: "comment", recipient_client_id: CLIENT, actor_team_member: asha, task: reel, comment: { body: "Look" } }], []);
  const [row] = (await send("GET", "/notifications", { token })).json();
  expect(row).toMatchObject({ type: "comment", actor: { name: "Asha" }, text: "Look" });
  expect(row.target).toEqual({ type: "task", id: TASK, label: "Reel" });
});

test("a plan and a shoot come with what the row shows, also when the client is hidden", async () => {
  const shoot = { id: LEAD, shoot_date: "2026-12-28", start_time: "10:00:00", client: { client_name: "Acme" } };
  fakeRows(
    [
      { ...EMPTY, type: "content_rejected", actor_client: { id: CLIENT, client_name: "Acme" }, plan: { id: TASK, plan_name: "July" }, text: "Hook" },
      { ...EMPTY, type: "shoot_booked", shoot },
      { ...EMPTY, type: "shoot_booked", shoot: { ...shoot, client: null } },
    ],
    [],
  );
  const target = { type: "shoot", id: LEAD, label: "Acme", shoot_date: "2026-12-28", start_time: "10:00" };
  expect((await send("GET", "/notifications", { token })).json()).toMatchObject([
    { target: { type: "plan", id: TASK, label: "July" }, text: "Hook" },
    { target },
    { target: { ...target, label: "Shoot" } },
  ]);
});

test("the count is only the unread ones", async () => {
  const calls = fakeSupabase({ ...me, [NOTIFICATIONS]: [200, null, { "content-range": "*/7" }] });
  expect((await send("GET", "/notifications/unread/count", { token })).json()).toEqual({ count: 7 });
  expect(calls.at(-1).method).toBe("HEAD");
  expect(params(calls.at(-1)).get("read_at")).toBe("is.null");
});

test("marking one as read changes only its time, and one that is missing or not mine is a 404", async () => {
  const calls = fakeSupabase({ [NOTIFICATIONS]: [200, [{ id: ROW }]] });
  expect((await send("PUT", `/notifications/${ROW}`, { token, body: { text: "x" } })).statusCode).toBe(200);
  expect(calls.at(-1)).toMatchObject({ method: "PATCH", body: { read_at: expect.any(String) } });
  expect(Object.keys(calls.at(-1).body)).toEqual(["read_at"]);
  expect(params(calls.at(-1)).get("id")).toBe(`eq.${ROW}`);

  fakeSupabase({ [NOTIFICATIONS]: [200, []] });
  expect((await send("PUT", `/notifications/${ROW}`, { token })).statusCode).toBe(404);
  expect((await send("PUT", "/notifications/abc", { token })).statusCode).toBe(404);
});

test("marking all as read changes only one's own unread ones", async () => {
  // Whose they are is decided by the access rules: test/database/clientNotifications.test.js
  const calls = fakeSupabase({ ...me, [NOTIFICATIONS]: [200, []] });
  expect((await send("PUT", "/notifications", { token })).statusCode).toBe(200);
  expect(calls.at(-1)).toMatchObject({ method: "PATCH", body: { read_at: expect.any(String) } });
  expect(Object.keys(calls.at(-1).body)).toEqual(["read_at"]);
  expect(params(calls.at(-1)).get("read_at")).toBe("is.null");
});

test("nobody can do anything without a login", async () => {
  fakeSupabase();
  expect((await send("PUT", "/notifications")).statusCode).toBe(401);
  expect((await send("GET", "/notifications")).statusCode).toBe(401);
});

test("a database error is logged and never sent", async () => {
  fakeSupabase({ ...me, [NOTIFICATIONS]: [500, { code: "XX000", message: "raw text", details: null }] });
  const answer = await send("GET", "/notifications/unread/count", { token });
  expect(answer.statusCode).toBe(500);
  expect(answer.body).not.toContain("raw text");
});
