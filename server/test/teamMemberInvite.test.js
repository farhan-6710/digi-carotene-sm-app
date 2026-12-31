import { expect, test } from "vitest";

import { countEmails, DAILY_EMAIL_LIMIT } from "../lib/emails/dailyEmailLimit";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTP = "/auth/v1/otp";
const HOME = "http://localhost:5173/auth?form-type=login";

const token = await makeToken();
const signedInAs = (role, member = { email: "asha@agency.co" }) => ({
  "/rest/v1/dc_profiles": [200, { team_members: role && memberWith("m1", role) }],
  "/rest/v1/dc_team_members": [200, member ? [member] : []],
});
const invite = (body, login = token) =>
  send("POST", `/team-members/${ID}/invite`, { token: login, body: { redirect_to: HOME, ...body } });
const emails = (calls) => calls.filter((call) => call.path.startsWith(OTP));

test("an admin invites a team member, at the email in the database, which the answer does not repeat", async () => {
  const calls = fakeSupabase(signedInAs("Admin"));
  const answer = await invite({ email: "other@example.com" });
  expect([answer.statusCode, answer.json()]).toEqual([200, { success: true }]);
  expect(emails(calls).map((call) => call.body)).toEqual([{ email: "asha@agency.co", create_user: true }]);
  expect(new URL(emails(calls)[0].path, "http://supabase").searchParams.get("redirect_to")).toBe(HOME);
  const read = calls.find((call) => call.path.startsWith("/rest/v1/dc_team_members"));
  expect(read.path).toContain(`id=eq.${ID}`);
});

test.each([
  ["a team member who is not an admin", signedInAs("Manager"), {}, 403],
  ["someone outside the team", signedInAs(null), {}, 403],
  ["a team member who is missing or of another organisation", signedInAs("Admin", null), {}, 404],
  ["another return address", signedInAs("Admin"), { redirect_to: "https://example.com" }, 400],
  ["no return address", signedInAs("Admin"), { redirect_to: undefined }, 400],
])("no invite goes out for %s", async (_case, answers, body, status) => {
  const calls = fakeSupabase(answers);
  expect((await invite(body)).statusCode).toBe(status);
  expect(emails(calls)).toHaveLength(0);
});

test("the refusal of the login service is shown", async () => {
  fakeSupabase({ ...signedInAs("Admin"), [OTP]: [429, { msg: "Too many emails" }] });
  const answer = await invite();
  expect([answer.statusCode, answer.json()]).toEqual([429, { error: "Too many emails" }]);
});

test("too many invites in a short time are refused", async () => {
  const login = await makeToken({ userId: "6f1c1d5e-0000-4000-8000-000000000002" });
  const calls = fakeSupabase(signedInAs("Admin"));
  for (let i = 0; i < 20; i += 1) await invite({}, login);
  expect((await invite({}, login)).statusCode).toBe(429);
  expect(emails(calls)).toHaveLength(20);
});

test("no invite goes out when the daily limit of the organisation is reached", async () => {
  const organisationId = "6f1c1d5e-0000-4000-8000-0000000000f1";
  const calls = fakeSupabase({ ...signedInAs("Admin"), "/rest/v1/rpc/dc_current_organisation_id": [200, organisationId] });
  countEmails(organisationId, DAILY_EMAIL_LIMIT);
  expect((await invite()).statusCode).toBe(429);
  expect(emails(calls)).toHaveLength(0);
});
