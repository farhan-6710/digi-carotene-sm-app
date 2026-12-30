import { beforeEach, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000d1";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const SLOT = { shoot_date: "2026-12-30", start_time: "10:00", end_time: "11:00" };
const POST_FORM = { projectId: ID, postType: "reel", toBePostedOn: { date: "2030-01-01", time: "10:00 AM" }, status: "editing" };

// Every address where the server itself asks for a permission: [permission, method, address, body]
const CALLS = [
  ["posts.create", "POST", "/posts", POST_FORM],
  ["posts.approve", "PUT", `/post-approvals/${ID}`, { status: "approved" }],
  ["shoots.update", "PUT", `/shoot-bookings/${ID}`, SLOT],
  ["shoots.update", "PUT", `/shoot-bookings/${ID}/status`, { status: "completed" }],
  ["clients.update", "POST", `/clients/${ID}/invite`, { redirect_to: "http://localhost:5173/auth" }],
  ["results.create", "POST", "/results/ad-accounts", {}],
  ["results.create", "POST", "/results/organic-accounts", {}],
  ["results.update", "PUT", `/results/benchmarks/${ID}/status`, { level: "campaign", status: "active" }],
  ["results.update", "PUT", `/results/benchmarks/${ID}/new-best-dismissal`, { level: "campaign" }],
  ["results.read", "POST", "/assistant/questions", {}],
  ["reports.read", "POST", "/results/report-emails", {}],
  ["leads.read", "GET", "/lead-follow-ups"],
  ["leads.read", "GET", "/leads/counts"],
  ["leads.import", "POST", "/leads/import", { rows: [{ row_number: 1 }] }],
  ["leads.import", "POST", "/leads/exports", { ids: [ID] }],
  ["auditLog.read", "GET", "/audit-log"],
];

const token = await makeToken();
const ask = (member, [, method, url, body]) => {
  const calls = fakeSupabase({
    "/rest/v1/dc_profiles": [200, [{ client_id: null, team_members: member }]],
    "/rest/v1/dc_clients": [200, [{ email: "a@b.co", is_active: true, created_by: "someone else" }]],
    "/rest/v1": [200, []],
  });
  return send(method, url, { token, body }).then((answer) => ({ answer, calls }));
};
const withPermission = (permission, scope) => {
  const [screen, action] = permission.split(".");
  return { id: ME, role: { is_admin: false, permissions: { [screen]: { read: "all", [action]: scope } } } };
};

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test.each(CALLS)("without %s, %s %s is a 403 and changes nothing", async (...call) => {
  const [permission] = call;
  const [screen, action] = permission.split(".");
  const onlyReads = { id: ME, role: { is_admin: false, permissions: action === "read" ? {} : { [screen]: { read: "all" } } } };
  const withoutRead = { id: ME, role: { is_admin: false, permissions: { [screen]: { [action]: "all", read: undefined } } } };
  for (const member of [memberWith(ME), onlyReads, ...(action === "read" ? [] : [withoutRead])]) {
    const { answer, calls } = await ask(member, call);
    expect(answer.statusCode).toBe(403);
    expect(calls.filter((sent) => sent.method !== "GET")).toEqual([]);
  }
});

test.each(CALLS)("with only %s in a role that an admin made, %s %s gets past the check", async (...call) => {
  const { answer } = await ask(withPermission(call[0], "all"), call);
  expect(answer.statusCode).not.toBe(403);
});

test("with \"own\" an invite is only for a client that they created", async () => {
  const invite = CALLS.find(([permission]) => permission === "clients.update");
  expect((await ask(withPermission("clients.update", "own"), invite)).answer.statusCode).toBe(403);
});
