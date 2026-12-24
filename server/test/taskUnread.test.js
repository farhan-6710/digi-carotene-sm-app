import { expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, OTHER, TASK, SECOND] = ["a1", "a2", "b1", "b2"].map(id);
const READS = "/rest/v1/dc_task_comment_reads";
const PROFILES = "/rest/v1/dc_profiles";
const COUNTS = "/rest/v1/rpc/dc_task_unread_counts";
const LAST_READ = `/tasks/${TASK}/last-read`;

const token = await makeToken();

test("unread comments are counted for all the tasks of a list at once", async () => {
  const calls = fakeSupabase({ [COUNTS]: [200, [{ task_id: TASK, unread: 3 }]] });
  const answer = await send("POST", "/tasks/unread", { token, body: { ids: [TASK, SECOND] } });
  expect(answer.json()).toEqual({ [TASK]: 3 });
  expect(calls).toHaveLength(1);
  expect(calls[0].body).toEqual({ p_task_ids: [TASK, SECOND] });
});

test("unread comments need a list of ids", async () => {
  const calls = fakeSupabase();
  for (const body of [{}, { ids: TASK }, { ids: ["abc"] }, { ids: [null] }]) {
    expect((await send("POST", "/tasks/unread", { token, body })).statusCode).toBe(400);
  }
  expect(calls).toHaveLength(0);
});

test("the last read time of a task is null when the member never read it", async () => {
  fakeSupabase({ [READS]: [200, []] });
  expect((await send("GET", LAST_READ, { token })).json()).toEqual({ last_read_at: null });
  fakeSupabase({ [READS]: [200, [{ last_read_at: "2026-12-01T10:00:00Z" }]] });
  expect((await send("GET", LAST_READ, { token })).json()).toEqual({ last_read_at: "2026-12-01T10:00:00Z" });
});

test("the server sets the member and the time of a read mark", async () => {
  const calls = fakeSupabase({ [PROFILES]: [200, { team_member_id: ME }], [READS]: [201, null] });
  const body = { team_member_id: OTHER, last_read_at: "2030-01-01T00:00:00Z" };
  const before = Date.now();
  expect((await send("PUT", LAST_READ, { token, body })).statusCode).toBe(200);
  const saved = calls.find((call) => call.path.startsWith(READS)).body;
  expect(saved).toMatchObject({ task_id: TASK, team_member_id: ME });
  expect(Date.parse(saved.last_read_at)).toBeGreaterThanOrEqual(before);
  expect(Date.parse(saved.last_read_at)).toBeLessThanOrEqual(Date.now());
});

test("a client has no read marks", async () => {
  const calls = fakeSupabase({ [PROFILES]: [200, { team_member_id: null }] });
  expect((await send("PUT", LAST_READ, { token })).statusCode).toBe(403);
  expect(calls.some((call) => call.path.startsWith(READS))).toBe(false);
});

test("unread numbers need a login", async () => {
  for (const [method, address] of [["POST", "/tasks/unread"], ["GET", LAST_READ], ["PUT", LAST_READ]]) {
    expect((await send(method, address)).statusCode).toBe(401);
  }
});
