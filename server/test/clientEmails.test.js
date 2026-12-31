import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { DAILY_EMAIL_LIMIT } from "../lib/emails/dailyEmailLimit";
import { emailError, fakeEmail } from "./fakeEmail";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ITEM] = ["a1", "d1"].map(id);
const ITEMS = "/rest/v1/dc_production_plan_items";
const PLANS = "/rest/v1/dc_production_plans";
const PENDING = {
  manager_approval: "approved", shoot_incharge_approval: "approved", client_approval: "pending",
  shoot_completed: false, moved_to_post_id: null,
};
const REJECTED = { ...PENDING, client_approval: "rejected" };
const CLIENT = { email: " Hello@Acme.test ", is_active: true };
const TEAM = { team_members: memberWith(ME, "Manager"), team_member: { id: ME, member_name: "Asha" }, client: null };

const token = await makeToken();
// Give an email that should not go out the time to do so
const waitABit = () => new Promise((resolve) => setTimeout(resolve, 30));

// Every test has its own plan, because the server remembers which plans it emailed about
let planNumber = 10;
let plan;
beforeEach(() => {
  planNumber += 1;
  plan = id(planNumber);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const database = ({ before = REJECTED, after = PENDING, client = CLIENT, profile = TEAM } = {}) => {
  const saved = { id: ITEM, production_plan_id: plan, item_name: "Hook", ...after };
  return fakeSupabase({
    "/rest/v1/dc_profiles": [200, profile],
    [`POST ${ITEMS}`]: [201, saved],
    [`PATCH ${ITEMS}`]: [200, [saved]],
    [`GET ${ITEMS}`]: [200, [before]],
    [`GET ${PLANS}?select=id&`]: [200, [{ id: plan }]],
    [PLANS]: [200, { plan_name: "July", client, team: [] }],
    "/rest/v1/rpc/dc_fetch_admins": [200, []],
    "/rest/v1/dc_team_members": [200, []],
  });
};
const add = () => send("POST", `/production-plans/${plan}/contents`, { token, body: { item_name: "Hook" } });
const change = (client_approval = "pending") => send("PUT", `/production-plans/contents/${ITEM}`, { token, body: { client_approval } });

test("new content asks the client by email, with a button to the plan in the client portal", async () => {
  const emails = fakeEmail();
  database();
  expect((await add()).statusCode).toBe(201);
  await vi.waitFor(() => expect(emails).toHaveLength(1));
  expect(emails[0].to).toEqual([{ name: "", address: "hello@acme.test" }]);
  expect(emails[0].subject).toBe('Asha asks you to approve content in the plan "July"');
  expect(emails[0].html).toContain(`href="http://localhost:5173/client-portal/plans/${plan}"`);
  expect(emails[0].html).toContain("Open in the client portal");
  expect(emails[0].html).not.toContain("team portal");
});

test("many contents of one plan are one email, also when one is asked again", async () => {
  const emails = fakeEmail();
  database();
  await add();
  await vi.waitFor(() => expect(emails).toHaveLength(1));
  await add();
  await change();
  await waitABit();
  expect(emails).toHaveLength(1);
});

test("content that the team changed and asks for again is an email", async () => {
  const emails = fakeEmail();
  database();
  await change();
  await vi.waitFor(() => expect(emails).toHaveLength(1));
});

test("nothing goes out when it waited already, does not wait, or the client did it", async () => {
  const emails = fakeEmail();
  for (const options of [
    { before: PENDING },
    { after: { ...PENDING, client_approval: "approved", manager_approval: "pending" } },
    { after: { ...PENDING, shoot_completed: true } },
    { profile: { team_members: null, team_member: null, client: { client_name: "Acme" } } },
  ]) {
    database(options);
    expect((await change()).statusCode).toBe(200);
    await waitABit();
  }
  expect(emails).toEqual([]);
});

test("a client without an email, or who is inactive or hidden, gets none", async () => {
  const emails = fakeEmail();
  for (const client of [{ ...CLIENT, email: null }, { ...CLIENT, is_active: false }, null]) {
    database({ client });
    expect((await add()).statusCode).toBe(201);
    await waitABit();
  }
  expect(emails).toEqual([]);
});

test("content is saved also when the email fails, and the daily limit counts these emails", async () => {
  const emails = fakeEmail(() => {
    throw emailError("ETIMEDOUT");
  });
  database();
  expect((await add()).statusCode).toBe(201);
  await vi.waitFor(() => expect(emails).toHaveLength(1));

  // One email for each plan, until the organisation has none left for today
  const sent = fakeEmail();
  for (let index = 0; index <= DAILY_EMAIL_LIMIT; index += 1) {
    plan = `6f1c1d5e-0000-4000-8000-000000001${String(index).padStart(3, "0")}`;
    database();
    expect((await add()).statusCode).toBe(201);
  }
  await waitABit();
  expect(sent.length).toBeGreaterThan(0);
  expect(sent.length).toBeLessThan(DAILY_EMAIL_LIMIT);
});
