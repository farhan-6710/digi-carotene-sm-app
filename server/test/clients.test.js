import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const CLIENTS = "/rest/v1/dc_clients";
const LINK_LOGIN = "/rest/v1/rpc/dc_link_profile_by_email";
const ID = "6f1c1d5e-0000-4000-8000-0000000000c1";
const BLOOM = { client_name: " Bloom ", email: " Hello@Bloom.CO ", mobile_number: "  " };

const token = await makeToken();
const saved = (calls) => calls.find((call) => ["POST", "PATCH"].includes(call.method) && call.path.startsWith(CLIENTS))?.body;
const linkedEmails = (calls) => calls.filter((call) => call.path === LINK_LOGIN).map((call) => call.body.lookup_email);

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("someone without the Clients screen gets only what a list to pick from needs", async () => {
  const bloom = { id: ID, client_name: "Bloom", is_active: true };
  const row = { ...bloom, email: "hello@bloom.co", mobile_number: "9000000000" };
  const open = async (team_members) => {
    fakeSupabase({ "/rest/v1/dc_profiles": [200, [{ team_members }]], [CLIENTS]: [200, [row]] });
    return (await send("GET", "/clients", { token })).json();
  };
  const role = (permissions) => ({ id: ID, role: { is_admin: false, permissions } });
  expect(await open(memberWith(ID, "Admin"))).toEqual([row]);
  expect(await open(role({ clients: { read: "own" } }))).toEqual([row]);
  expect(await open(role({ projects: { read: "own" } }))).toEqual([bloom]);
  expect(await open(null)).toEqual([bloom]);
});

describe("saving a client", () => {
  test("trims the text, lower-cases the email and saves empty text as null", async () => {
    const calls = fakeSupabase({ [`POST ${CLIENTS}`]: [201, { id: ID, email: "hello@bloom.co" }] });
    const answer = await send("POST", "/clients", { token, body: BLOOM });
    expect(answer.statusCode).toBe(201);
    expect(saved(calls)).toEqual({
      client_name: "Bloom",
      email: "hello@bloom.co",
      primary_contact_name: null,
      mobile_number: null,
      secondary_contact_name: null,
      secondary_mobile_number: null,
      website_name: null,
    });
    expect(linkedEmails(calls)).toEqual(["hello@bloom.co"]);
  });

  test("saves account columns and the status only when the form sends them, and nothing else", async () => {
    const calls = fakeSupabase({ [CLIENTS]: [200, [{ id: ID, email: null }]] });
    const body = { client_name: "Bloom", lifecycle: "paused", retainer_monthly: null, is_active: false, source_lead_id: ID };
    await send("PUT", `/clients/${ID}`, { token, body });
    expect(saved(calls)).toMatchObject({ lifecycle: "paused", retainer_monthly: null, is_active: false });
    expect(saved(calls)).not.toHaveProperty("services");
    expect(saved(calls)).not.toHaveProperty("source_lead_id");
    expect(linkedEmails(calls)).toEqual([]);
  });

  test("still works when linking the login fails", async () => {
    fakeSupabase({
      [LINK_LOGIN]: [500, { code: "XX000", message: "boom" }],
      [CLIENTS]: [200, [{ id: ID, email: "hello@bloom.co" }]],
    });
    const answer = await send("PUT", `/clients/${ID}`, { token, body: BLOOM });
    expect(answer.statusCode).toBe(200);
    expect(console.error).toHaveBeenCalled();
  });

  test("refuses values that are not valid before asking the database", async () => {
    const calls = fakeSupabase();
    const problems = {
      "Client name is required.": { client_name: " " },
      "Enter a valid portal user email.": { email: "hello" },
      "Monthly retainer must be a positive amount.": { retainer_monthly: -1 },
      "Renewal date can't be before the contract start.": { contract_start: "2026-02-01", renewal_date: "2026-01-01" },
      "Enter a valid renewal date.": { renewal_date: "soon" },
      "Pick a lifecycle from the list.": { lifecycle: "gone" },
      "Pick an account owner from the list.": { account_owner_id: "me" },
      "Pick services from the list.": { services: "seo" },
      "Pick active or inactive.": { is_active: "yes" },
    };
    for (const [error, values] of Object.entries(problems)) {
      const answer = await send("POST", "/clients", { token, body: { client_name: "Bloom", ...values } });
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error });
    }
    expect(calls).toHaveLength(0);
  });

  test("a new email needs a real ending, but an odd one that was saved before does not block other changes", async () => {
    const calls = fakeSupabase({ [CLIENTS]: [200, [{ id: ID, email: "old@site.x" }]] });
    const save = async (email) => {
      const answer = await send("PUT", `/clients/${ID}`, { token, body: { client_name: "Bloom", email } });
      return [answer.statusCode, answer.json().error];
    };
    expect(await save("new@site.x")).toEqual([400, "Enter a valid portal user email."]);
    expect(saved(calls)).toBeUndefined();
    expect(await save("old@site.x")).toEqual([200, undefined]);
    expect(saved(calls)).toMatchObject({ client_name: "Bloom", email: "old@site.x" });
    expect(await save("new@site.co")).toEqual([200, undefined]);
  });

  test("says that an email is taken, without saying where", async () => {
    const error = "This email is already in use. Use another one.";
    // The check of the database refuses it, or, when two people save it at once, its unique index
    const refusals = [
      [400, { code: "P0001", message: error, details: null }],
      [409, { code: "23505", message: "duplicate key value", details: "Key (email)" }],
    ];
    for (const [method, address] of [["POST", "/clients"], ["PUT", `/clients/${ID}`]]) {
      for (const [status, refusal] of refusals) {
        fakeSupabase({ [`GET ${CLIENTS}`]: [200, [{ email: null }]], [CLIENTS]: [400, refusal] });
        const answer = await send(method, address, { token, body: BLOOM });
        expect([answer.statusCode, answer.json()]).toEqual([status, { error }]);
      }
    }
  });
});

describe("a client that is missing or not allowed", () => {
  test("is a 404 for reading, changing and deleting", async () => {
    fakeSupabase({ [CLIENTS]: [200, []] });
    for (const method of ["GET", "PUT", "DELETE"]) {
      const answer = await send(method, `/clients/${ID}`, { token, body: BLOOM });
      expect(answer.statusCode).toBe(404);
      expect(answer.json()).toEqual({ error: "Client not found." });
    }
  });

  test("is a 404 for an id that is not an id, without asking the database", async () => {
    const calls = fakeSupabase();
    for (const path of ["/clients/abc", "/clients/abc/history", "/team-members/abc"]) {
      expect((await send("GET", path, { token })).statusCode).toBe(404);
    }
    expect(calls).toHaveLength(0);
  });
});

test("a client with projects, production plans or shoot bookings cannot be deleted", async () => {
  fakeSupabase({ [CLIENTS]: [409, { code: "23503", message: "violates foreign key constraint" }] });
  const answer = await send("DELETE", `/clients/${ID}`, { token });
  expect(answer.statusCode).toBe(409);
  expect(answer.json().error).toBe(
    "This client still has projects, production plans or shoot bookings. Remove those first, then try again.",
  );
});

test("the clients need a login", async () => {
  fakeSupabase();
  expect((await send("GET", "/clients")).statusCode).toBe(401);
});
