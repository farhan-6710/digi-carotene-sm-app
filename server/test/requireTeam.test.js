import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000e1";
const CLIENT = "6f1c1d5e-0000-4000-8000-0000000000c1";
const PROFILES = "/rest/v1/dc_profiles";
const token = await makeToken();

// Only for the team. One address of each route file is enough where the whole file is behind requireTeam
const TEAM_ONLY = [
  ["GET", "/roles"],
  ["POST", "/projects/sm/assignments"],
  ["GET", "/post-approvals/count"],
  ["GET", "/dashboard/posts"],
  ["GET", "/todos"],
  ["GET", "/assignment-rules"],
  ["GET", "/audit-log"],
  ["POST", "/crm-picklists"],
  ["GET", "/crm-preferences"],
  ["GET", "/crm-settings"],
  ["GET", "/leads"],
  ["GET", "/leads/overdue-follow-ups/count"],
  ["GET", "/lead-activities"],
  ["GET", "/lead-follow-ups"],
  ["GET", "/lead-meetings"],
  ["DELETE", `/lead-notes/${ID}`],
  ["GET", "/lead-saved-views"],
  ["GET", "/sales-report"],
  ["DELETE", `/task-checklist-items/${ID}`],
  ["DELETE", `/task-dependencies/${ID}`],
  ["GET", "/task-saved-views"],
  ["GET", "/search?q=bloom"],
  ["GET", "/team-members"],
  ["GET", `/team-members/${ID}`],
  ["GET", `/team-members/${ID}/projects`],
  ["GET", `/team-members/${ID}/production-plans`],
  ["POST", "/team-members"],
  ["GET", "/clients"],
  ["GET", "/shoot-bookings/team?show=booked"],
  ["POST", "/tasks/by-key", { keys: ["DC-1"] }],
  ["POST", "/tasks/unread", { ids: [ID] }],
  ["GET", `/tasks/${ID}/dependencies`],
];

// Everything that the pages of the client portal call
const ADS = `ad_account_id=${ID}`;
const PORTAL = [
  ["GET", "/profile"],
  ["GET", "/organisation"],
  ["GET", `/clients/${CLIENT}`],
  ["GET", "/notifications"],
  ["GET", "/notifications/unread/count"],
  ["PUT", "/notifications"],
  ["PUT", `/notifications/${ID}`],
  ["GET", `/posts?client_id=${CLIENT}`],
  ["GET", `/posts?project_id=${ID}`],
  ...["sm", "dev", "other"].flatMap((kind) => [
    ["GET", `/projects/${kind}?client_id=${CLIENT}`],
    ["GET", `/projects/${kind}/${ID}`],
  ]),
  ["GET", `/team-members?ids=${ID}`],
  ["GET", "/team-members/admins"],
  ["GET", `/production-plans?client_id=${CLIENT}`],
  ["GET", `/production-plans/${ID}`],
  ["PUT", `/production-plans/contents/${ID}`, { client_approval: "approved" }],
  ["GET", "/shoot-bookings"],
  ["GET", "/shoot-bookings/busy-slots"],
  ["POST", "/shoot-bookings", {}],
  ["PUT", `/shoot-bookings/${ID}/status`, { status: "cancelled" }],
  ["GET", "/tasks/client"],
  ["GET", `/tasks/${ID}`],
  ["GET", `/tasks/${ID}/subtasks`],
  ["GET", `/tasks/${ID}/comments`],
  ["POST", `/tasks/${ID}/comments`, { body: "Hi" }],
  ["PUT", `/task-comments/${ID}`, { body: "Hi" }],
  ["DELETE", `/task-comments/${ID}`],
  ["GET", `/tasks/${ID}/files`],
  ["POST", `/tasks/${ID}/files`],
  ["GET", `/task-files/${ID}/links`],
  ["DELETE", `/task-files/${ID}`],
  ["GET", "/results/organic-accounts"],
  ["GET", "/results/ad-accounts"],
  ["POST", `/results/organic-accounts/${ID}/sync`],
  ["POST", `/results/ad-accounts/${ID}/sync`],
  ["GET", `/results/organic-accounts/${ID}/facebook-numbers`],
  ["GET", "/results/instagram-profiles"],
  ["GET", "/results/instagram-posts"],
  ["GET", "/results/instagram-posts/1"],
  ["GET", "/results/instagram-followers"],
  ["GET", `/results/active-benchmarks?${ADS}`],
  ["GET", `/results/benchmarks?${ADS}`],
  ["POST", "/results/benchmarks", {}],
  ["GET", `/results/campaigns?${ADS}`],
  ...["campaigns", "adsets", "ads"].flatMap((level) => [
    ["GET", `/results/${level}/1?${ADS}`],
    ["GET", `/results/${level}/1/learning?${ADS}`],
    ["GET", `/results/${level}/1/breakdown?${ADS}`],
  ]),
  ["POST", "/assistant/questions", {}],
];

const CLIENT_LOGIN = { role: "client", client_id: CLIENT, team_member_id: null, team_members: null, clients: { is_active: true } };
// While an organisation is paused the profile keeps the id, and the database hides the row of the team member
const OUTSIDERS = [
  ["a client", CLIENT_LOGIN],
  ["a team member of a paused organisation", { team_member_id: ID, team_members: null }],
  ["someone without a portal", { client_id: null, team_member_id: null, team_members: null }],
];

// What this login gets from an address
async function ask(login, [method, url, body]) {
  const calls = fakeSupabase({ [PROFILES]: [200, [login]], "/rest/v1": [200, []] });
  const { statusCode, body: text } = await send(method, url, { token, body });
  return { statusCode, text, calls };
}

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe.each(TEAM_ONLY)("%s %s is only for the team", (...address) => {
  test.each(OUTSIDERS)("%s gets a 403, and nothing changes", async (_who, login) => {
    const { statusCode, text, calls } = await ask(login, address);
    expect(statusCode).toBe(403);
    expect(JSON.parse(text)).toHaveProperty("error");
    expect(calls.filter((call) => call.method !== "GET")).toEqual([]);
  });

  test("an admin gets through", async () => {
    const { statusCode } = await ask({ team_member_id: ID, team_members: memberWith(ID, "Admin") }, address);
    expect(statusCode).not.toBe(403);
  });
});

test.each(PORTAL)("a client still reaches %s %s", async (...address) => {
  const { statusCode, text } = await ask(CLIENT_LOGIN, address);
  expect(statusCode, text).not.toBe(403);
  expect(text).not.toContain("This address does not exist.");
});
