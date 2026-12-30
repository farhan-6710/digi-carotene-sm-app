import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { emailTeam, sendInBackground } from "../lib/emails/emailTeam";
import { createUserClient } from "../lib/supabase";
import { emailError, fakeEmail } from "./fakeEmail";
import { fakeSupabase, USER_ID } from "./fakeSupabase";
import { memberWith } from "./roles";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const [ME, ASHA, RAVI, SARA] = ["a1", "a2", "a3", "a4"].map((end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`);
const member = (id, email, role = "Manager") => ({ ...memberWith(id, role), email });
const TEAM = [member(ASHA, " Asha@Example.com "), member(RAVI, "ravi@example.com")];
const database = (people, profile = { team_member: { id: ME, member_name: "Me <b>" }, client: null }) => ({
  "/rest/v1/dc_profiles": [200, profile],
  "/rest/v1/dc_team_members": [200, people],
});
const locals = { supabase: createUserClient("token"), userId: USER_ID };
const alertTeam = (change) =>
  emailTeam({ locals, memberIds: [ASHA, RAVI], permission: "tasks.read", words: "did it", path: "/team-portal/tasks", ...change });
const addresses = (emails) => emails.map((email) => email.to[0].address);

let logged;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(logged.mock.calls)).not.toContain("@example.com");
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("everyone gets an email of their own, with who did what and a button to open it", async () => {
  const emails = fakeEmail();
  fakeSupabase(database(TEAM));
  await alertTeam();
  expect(addresses(emails)).toEqual(["asha@example.com", "ravi@example.com"]);
  expect(emails[0].subject).toBe("Me <b> did it");
  expect(emails[0].html).toContain("Me &lt;b&gt; did it");
  expect(emails[0].html).toContain("Sent by the Sunrise &amp; Co Media team portal.");
  expect(emails[0].html).not.toContain("Digi Carotene");
  expect(emails[0].html).toContain('href="http://localhost:5173/team-portal/tasks"');
});

test("the person who did it, someone without an address and a second account with the same address get none", async () => {
  const emails = fakeEmail();
  fakeSupabase(database([member(ME, "me@example.com"), member(SARA, " "), ...TEAM, member(SARA, "ASHA@example.com")]));
  await alertTeam();
  expect(addresses(emails)).toEqual(["asha@example.com", "ravi@example.com"]);
});

test("a role that may not open it gets none", async () => {
  const emails = fakeEmail();
  fakeSupabase(database([member(ASHA, "asha@example.com", null), member(RAVI, "ravi@example.com", "Admin")]));
  await alertTeam();
  expect(addresses(emails)).toEqual(["ravi@example.com"]);
});

test("what a client did goes to the team, although a client can't read the roles", async () => {
  const emails = fakeEmail();
  fakeSupabase(database([{ id: ASHA, email: "asha@example.com", role: null }], { team_member: null, client: { client_name: "Acme" } }));
  await alertTeam();
  expect(emails[0].subject).toBe("Acme did it");
});

test("without anyone to tell nothing is looked up", async () => {
  const calls = fakeSupabase();
  await alertTeam({ memberIds: [null, undefined] });
  expect(calls).toEqual([]);
});

test("one address that fails does not stop the others, but no connection does", async () => {
  fakeSupabase(database(TEAM));
  let emails = fakeEmail(() => {
    throw emailError("EENVELOPE", "550 no such user");
  });
  await alertTeam();
  expect(emails).toHaveLength(2);
  emails = fakeEmail(() => {
    throw emailError("ETIMEDOUT");
  });
  await alertTeam();
  expect(emails).toHaveLength(1);
});

test("in the background, a failure is only logged, and without a key nothing runs", async () => {
  const sendAlerts = vi.fn().mockRejectedValue(new Error("broken"));
  vi.stubEnv("RESEND_API_KEY", "");
  sendInBackground(sendAlerts);
  expect(sendAlerts).not.toHaveBeenCalled();

  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("EMAIL_FROM", "hello@example.com");
  sendInBackground(sendAlerts);
  await vi.waitFor(() => expect(logged).toHaveBeenCalledWith("An email alert failed: broken"));
});

test("without a sender address nothing runs, and the log says what is missing", () => {
  const sendAlerts = vi.fn().mockResolvedValue();
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("EMAIL_FROM", "");
  sendInBackground(sendAlerts);
  expect(sendAlerts).not.toHaveBeenCalled();
  expect(logged).toHaveBeenCalledWith("An email alert was not sent: EMAIL_FROM is missing");
});
