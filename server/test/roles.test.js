import { beforeEach, describe, expect, test, vi } from "vitest";

import { catchMessages } from "./catchMessages";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const ROLES = "/rest/v1/dc_roles";
const ID = "6f1c1d5e-0000-4000-8000-0000000000d1";
const FORM = { name: " Writer ", permissions: { posts: { read: "own", create: "all" } } };
const row = (values) => ({ id: ID, name: "Writer", is_admin: false, permissions: FORM.permissions, members: [], ...values });
const people = (count) => Array.from({ length: count }, (_, index) => ({ id: String(index) }));

const token = await makeToken();
const signedInAs = (role) => ({ "/rest/v1/dc_profiles": [200, [{ team_members: memberWith("me", role) }]] });
const isWrite = (call) => call.method !== "GET";
const WRITES = [["POST", "/roles", FORM], ["PUT", `/roles/${ID}`, FORM], ["DELETE", `/roles/${ID}`]];

let readMessages;
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  readMessages = catchMessages();
});

test("roles need a login", async () => {
  fakeSupabase();
  for (const [method, url, body] of [["GET", "/roles"], ...WRITES]) expect((await send(method, url, { body })).statusCode).toBe(401);
});

test("the list has how many people have each role, with the Admin role first and then by name", async () => {
  const calls = fakeSupabase({ [ROLES]: [200, [row({ name: "Admin", is_admin: true, members: people(2) }), row()]] });
  const writer = { id: ID, name: "Writer", is_admin: false, permissions: FORM.permissions };
  expect((await send("GET", "/roles", { token })).json()).toEqual([
    { ...writer, name: "Admin", is_admin: true, member_count: 2 },
    { ...writer, member_count: 0 },
  ]);
  expect(new URL(calls[0].path, "http://supabase").searchParams.get("order")).toBe("is_admin.desc,name.asc");
});

test("only an admin may create, change or delete a role", async () => {
  const others = [memberWith("me", "Manager"), memberWith("me", "Sales Manager"), memberWith("me"), null];
  for (const member of others) {
    const calls = fakeSupabase({ "/rest/v1/dc_profiles": [200, [{ team_members: member }]], [ROLES]: [200, [row()]] });
    for (const [method, url, body] of WRITES) {
      const answer = await send(method, url, { token, body });
      expect([answer.statusCode, answer.json().error]).toEqual([403, "Only an admin can manage roles."]);
    }
    expect(calls.every((call) => call.path.startsWith("/rest/v1/dc_profiles"))).toBe(true);
  }
  expect(await readMessages()).toEqual([]);
});

describe("saving a role", () => {
  test("saves only the name and the permissions, answers the role and tells open pages", async () => {
    for (const [method, url, status] of [["POST", "/roles", 201], ["PUT", `/roles/${ID}`, 200]]) {
      const calls = fakeSupabase({ ...signedInAs("Admin"), [`POST ${ROLES}`]: [201, row({ members: people(3) })], [ROLES]: [200, [row({ members: people(3) })]] });
      const answer = await send(method, url, { token, body: { ...FORM, is_admin: true, id: "x" } });
      expect(answer.statusCode).toBe(status);
      expect(answer.json()).toEqual({ id: ID, name: "Writer", is_admin: false, permissions: FORM.permissions, member_count: 3 });
      expect(calls.filter(isWrite).map((call) => call.body)).toEqual([{ name: "Writer", permissions: FORM.permissions }]);
      expect(await readMessages()).toEqual([[ORGANISATION_ID, "roles-changed"]]);
    }
  });

  test("refuses a missing name, and permissions that do not exist", async () => {
    const calls = fakeSupabase(signedInAs("Admin"));
    const wrongPermissions = [
      undefined, null, [], "all",
      { rockets: { read: "all" } }, { toString: { read: "all" } }, { posts: "all" }, { posts: null },
      { posts: { launch: "all" } }, { posts: { constructor: "all" } }, { posts: { read: "some" } }, { posts: { create: "own" } },
      { team: { read: "all", update: "all" } },
    ];
    for (const [error, values] of [
      ["Role name is required.", { name: "  " }],
      ["Role name is required.", { name: undefined }],
      ...wrongPermissions.map((permissions) => ["Pick permissions from the list.", { permissions }]),
    ]) {
      const answer = await send("POST", "/roles", { token, body: { ...FORM, ...values } });
      expect([answer.statusCode, answer.json().error]).toEqual([400, error]);
    }
    expect(calls.filter(isWrite)).toEqual([]);
  });

  test("a name that exists is a 409", async () => {
    const taken = [409, { code: "23505", message: "duplicate key value", details: null }];
    for (const [method, url] of WRITES.slice(0, 2)) {
      fakeSupabase({ ...signedInAs("Admin"), [`GET ${ROLES}`]: [200, [row()]], [ROLES]: taken });
      const answer = await send(method, url, { token, body: FORM });
      expect([answer.statusCode, answer.json().error]).toEqual([409, "A role with this name already exists."]);
    }
    expect(await readMessages()).toEqual([]);
  });
});

test("the Admin role can't be changed or deleted, and a missing role is a 404", async () => {
  for (const [rows, status] of [[[row({ name: "Admin", is_admin: true })], 409], [[], 404]]) {
    const calls = fakeSupabase({ ...signedInAs("Admin"), [ROLES]: [200, rows] });
    for (const [method, url, body] of WRITES.slice(1)) expect((await send(method, url, { token, body })).statusCode).toBe(status);
    expect(calls.filter(isWrite)).toEqual([]);
  }
  expect((await send("DELETE", "/roles/abc", { token })).statusCode).toBe(404);
});

describe("deleting a role", () => {
  test("works when nobody has it, and tells open pages", async () => {
    fakeSupabase({ ...signedInAs("Admin"), [ROLES]: [200, [row()]] });
    expect((await send("DELETE", `/roles/${ID}`, { token })).json()).toEqual({ success: true });
    expect(await readMessages()).toEqual([[ORGANISATION_ID, "roles-changed"]]);
  });

  test("is refused while people have it, and says how many", async () => {
    for (const [count, error] of [
      [1, "1 person has this role. Give them another role first."],
      [3, "3 people have this role. Give them another role first."],
    ]) {
      const calls = fakeSupabase({ ...signedInAs("Admin"), [ROLES]: [200, [row({ members: people(count) })]] });
      const answer = await send("DELETE", `/roles/${ID}`, { token });
      expect([answer.statusCode, answer.json().error]).toEqual([409, error]);
      expect(calls.filter(isWrite)).toEqual([]);
    }
  });
});
