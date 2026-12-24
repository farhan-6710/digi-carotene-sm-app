import { beforeEach, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const PREFERENCES = "/rest/v1/dc_crm_user_preferences";
const PROFILES = "/rest/v1/dc_profiles";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER = "6f1c1d5e-0000-4000-8000-0000000000a2";

const token = await makeToken();
const signedInAs = (team_member_id) => ({ [PROFILES]: [200, [{ team_member_id }]] });
const save = (body) => send("PUT", "/crm-preferences", { token, body });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("someone who never saved anything gets the alerts", async () => {
  const calls = fakeSupabase({ ...signedInAs(ME), [PREFERENCES]: [200, []] });
  const answer = await send("GET", "/crm-preferences", { token });
  expect(answer.json()).toEqual({ lead_columns: [], new_lead_assigned: true });
  expect(calls[1].path).toContain(`team_member_id=eq.${ME}`);
});

test("saving one preference sends only that one, for the signed-in member", async () => {
  for (const change of [{ new_lead_assigned: false }, { lead_columns: ["name", "stage"] }]) {
    const calls = fakeSupabase({ ...signedInAs(ME), [PREFERENCES]: [200, { new_lead_assigned: false }] });
    expect((await save({ ...change, team_member_id: OTHER, email_reminders: true })).statusCode).toBe(200);
    expect(calls[1].body).toEqual({ team_member_id: ME, ...change });
  }
});

test("someone who is not in the team saves nothing", async () => {
  const calls = fakeSupabase(signedInAs(null));
  expect((await save({ new_lead_assigned: false })).statusCode).toBe(403);
  expect(calls).toHaveLength(1);
});

test("values that are not valid are refused before asking the database", async () => {
  const calls = fakeSupabase();
  for (const body of [{ new_lead_assigned: "no" }, { lead_columns: "name" }, { lead_columns: [1] }]) {
    expect((await save(body)).statusCode).toBe(400);
  }
  expect(calls).toHaveLength(0);
});
