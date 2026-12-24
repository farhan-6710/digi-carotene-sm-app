import { expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const ADDRESS = "/clients/6f1c1d5e-0000-4000-8000-0000000000c1/invite";
const OTP = "/auth/v1/otp";
const HOME = "http://localhost:5173/auth?form-type=login";

const token = await makeToken();
const signedInAs = (team_role, client = { email: "hello@bloom.co", is_active: true }) => ({
  "/rest/v1/dc_profiles": [200, { team_members: team_role && { id: "m1", team_role } }],
  "/rest/v1/dc_clients": [200, client ? [client] : []],
});
const invite = (body) => send("POST", ADDRESS, { token, body: { redirect_to: HOME, ...body } });
const emails = (calls) => calls.filter((call) => call.path.startsWith(OTP));

test("an admin or manager invites a client, at the email that the client has in the database", async () => {
  for (const role of ["admin", "manager"]) {
    const calls = fakeSupabase(signedInAs(role));
    expect((await invite({ email: "other@example.com" })).statusCode).toBe(200);
    expect(emails(calls).map((call) => call.body)).toEqual([{ email: "hello@bloom.co", create_user: true }]);
    expect(new URL(emails(calls)[0].path, "http://supabase").searchParams.get("redirect_to")).toBe(HOME);
  }
});

test.each([
  ["another role", signedInAs("editor"), {}, 403],
  ["someone outside the team", signedInAs(null), {}, 403],
  ["a client that is missing or hidden", signedInAs("admin", null), {}, 404],
  ["an inactive client", signedInAs("admin", { email: "hello@bloom.co", is_active: false }), {}, 409],
  ["a client without an email", signedInAs("admin", { email: null, is_active: true }), {}, 409],
  ["another return address", signedInAs("admin"), { redirect_to: "https://example.com" }, 400],
])("no invite goes out for %s", async (_case, answers, body, status) => {
  const calls = fakeSupabase(answers);
  expect((await invite(body)).statusCode).toBe(status);
  expect(emails(calls)).toHaveLength(0);
});

test("the refusal of the login service is shown", async () => {
  fakeSupabase({ ...signedInAs("admin"), [OTP]: [429, { msg: "Too many emails" }] });
  const answer = await invite();
  expect(answer.statusCode).toBe(429);
  expect(answer.json()).toEqual({ error: "Too many emails" });
});

test("too many invites in a short time are refused", async () => {
  const calls = fakeSupabase(signedInAs("admin"));
  for (let i = 0; i < 20; i += 1) await invite();
  expect((await invite()).statusCode).toBe(429);
  expect(emails(calls).length).toBeLessThan(20);
});
