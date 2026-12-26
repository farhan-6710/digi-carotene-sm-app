import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const AUDIT_LOG = "/rest/v1/dc_audit_log";
const PROFILES = "/rest/v1/dc_profiles";
const [ME, LEAD, GONE, CLIENT] = ["a1", "b1", "b2", "c1"].map((end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`);

const token = await makeToken();
const signedInAs = (role) => ({ [PROFILES]: [200, [{ team_members: memberWith(ME, role) }]] });
const counted = (total) => ({ [`${AUDIT_LOG}?select=id&`]: [200, [], { "content-range": `*/${total}` }] });
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const open = (query = "") => send("GET", `/audit-log${query}`, { token });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("only admins can open the audit log", async () => {
  for (const role of ["Sales Manager", "Sales Executive", "Manager"]) {
    const calls = fakeSupabase(signedInAs(role));
    expect((await open()).statusCode).toBe(403);
    expect(calls).toHaveLength(1);
  }
  fakeSupabase({ [PROFILES]: [200, [{ team_members: null }]] });
  expect((await open()).statusCode).toBe(403);
});

test("the filters count and load the same rows, and days are days in India", async () => {
  const calls = fakeSupabase({ ...signedInAs("Admin"), ...counted(3), [AUDIT_LOG]: [200, []] });
  await open(`?actor=${ME}&entity=lead&action=stage&from=2026-12-01&to=2026-12-02`);
  const [, count, rows] = calls;
  for (const call of [count, rows]) {
    expect(params(call).get("actor_id")).toBe(`eq.${ME}`);
    expect(params(call).get("entity_type")).toBe("eq.lead");
    expect(params(call).get("field")).toBe("eq.stage");
    expect(params(call).getAll("created_at")).toEqual([
      "gte.2026-12-01T00:00:00+05:30",
      "lte.2026-12-02T23:59:59.999+05:30",
    ]);
  }
  expect(params(rows).get("order")).toBe("created_at.desc,id.asc");
});

test("each row has the name of its lead or client, and null when that is gone", async () => {
  const rows = [
    { id: 1, entity_type: "lead", entity_id: LEAD },
    { id: 2, entity_type: "lead", entity_id: GONE },
    { id: 3, entity_type: "client", entity_id: CLIENT },
    { id: 4, entity_type: "lead_import", entity_id: null },
  ];
  fakeSupabase({
    ...signedInAs("Admin"),
    ...counted(4),
    [AUDIT_LOG]: [200, rows],
    "/rest/v1/dc_leads": [200, [{ id: LEAD, name: "Asha" }]],
    "/rest/v1/dc_clients": [200, [{ id: CLIENT, client_name: "Bloom" }]],
  });
  const answer = (await open()).json();
  expect(answer.rows.map((row) => row.entity_name)).toEqual(["Asha", null, "Bloom", null]);
  expect(answer).toMatchObject({ total: 4, page: 0, page_count: 1 });
});

describe("the page in the address", () => {
  const openPage = async (page, total) => {
    const calls = fakeSupabase({ ...signedInAs("Admin"), ...counted(total), [AUDIT_LOG]: [200, []] });
    const answer = await open(`?page=${page}`);
    expect(answer.statusCode).toBe(200);
    expect(params(calls[2]).get("limit")).toBe("25");
    return { ...answer.json(), offset: params(calls[2]).get("offset") };
  };

  test("has 25 rows", async () => {
    expect(await openPage(2, 51)).toMatchObject({ page: 2, page_count: 3, total: 51, offset: "50" });
  });

  test("past the end gives the last page", async () => {
    expect(await openPage(99, 50)).toMatchObject({ page: 1, page_count: 2, offset: "25" });
    expect(await openPage(1, 0)).toMatchObject({ page: 0, page_count: 1, offset: "0" });
  });

  test("that is not a page gives the first one", async () => {
    for (const page of ["abc", "-3", "0.5", "NaN"]) expect((await openPage(page, 51)).page).toBe(0);
  });
});

test("a broken user or date in the address is a 400", async () => {
  const calls = fakeSupabase();
  for (const query of ["?actor=me", "?from=soon", "?to=1"]) expect((await open(query)).statusCode).toBe(400);
  expect(calls).toHaveLength(0);

  // A day that does not exist gets past the first check, and the database refuses it
  const outOfRange = { code: "22008", message: "date/time field value out of range", details: null };
  fakeSupabase({ ...signedInAs("Admin"), [AUDIT_LOG]: [400, outOfRange] });
  expect((await open("?from=2026-02-31")).statusCode).toBe(400);
});
