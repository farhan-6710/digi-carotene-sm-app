import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { catchMessages } from "./catchMessages";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const CREATE = "/rest/v1/rpc/dc_create_organisation";
const ORGANISATIONS = "/rest/v1/dc_organisations";
const DETAILS = {
  organisation_name: "Sunrise Media",
  email: "hello@sunrise.in",
  phone: "+91 98765 43210",
  whatsapp: null,
  address: "Pune",
  working_hours: "10 to 7",
};
const SAVED = { id: ORGANISATION_ID, ...DETAILS, logo_url: null };
const signedInAs = (role) => ({ "/rest/v1/dc_profiles": [200, { team_members: role && memberWith("m1", role) }] });
const params = (call) => new URL(call.path, "http://supabase").searchParams;

const token = await makeToken();

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("every address needs a login", async () => {
  const calls = fakeSupabase();
  for (const [method, address] of [["POST", "/organisation"], ["GET", "/organisation"], ["PUT", "/organisation"], ["DELETE", "/organisation"]]) {
    expect((await send(method, address)).statusCode).toBe(401);
  }
  expect(calls).toHaveLength(0);
});

describe("creating an organisation", () => {
  const create = async (body) => send("POST", "/organisation", { token: await makeToken({ userId: randomUUID() }), body });
  const FORM = { organisation_name: " Sunrise Media ", member_name: " Asha " };

  test("is one database call, and answers only the id", async () => {
    const calls = fakeSupabase({ [CREATE]: [200, ORGANISATION_ID] });
    const answer = await create({ ...FORM, task_prefix: "X", is_active: false });
    expect([answer.statusCode, answer.json()]).toEqual([201, { id: ORGANISATION_ID }]);
    expect(calls.map((call) => call.body)).toEqual([{ p_organisation_name: "Sunrise Media", p_member_name: "Asha" }]);
  });

  test("needs both names", async () => {
    const calls = fakeSupabase();
    const problems = [
      [{ ...FORM, organisation_name: " " }, "Organisation name is required."],
      [{ ...FORM, organisation_name: 5 }, "Organisation name is required."],
      [{ ...FORM, member_name: undefined }, "Your name is required."],
    ];
    for (const [body, error] of problems) {
      const answer = await create(body);
      expect([answer.statusCode, answer.json()]).toEqual([400, { error }]);
    }
    expect(calls).toHaveLength(0);
  });

  test("passes on why the database refuses, such as someone who has an organisation already", async () => {
    const message = "You already belong to an organisation.";
    fakeSupabase({ [CREATE]: [400, { code: "P0001", message, details: null }] });
    const answer = await create(FORM);
    expect([answer.statusCode, answer.json()]).toEqual([400, { error: message }]);
  });

  test("waits after 10 tries in 15 minutes, and another person can go on", async () => {
    fakeSupabase({ [CREATE]: [200, ORGANISATION_ID] });
    const own = await makeToken({ userId: randomUUID() });
    const tryAgain = () => send("POST", "/organisation", { token: own, body: FORM });
    for (let count = 0; count < 10; count += 1) expect((await tryAgain()).statusCode).toBe(201);
    expect((await tryAgain()).statusCode).toBe(429);
    expect((await create(FORM)).statusCode).toBe(201);
  });
});

describe("the own organisation", () => {
  test("comes with its contact details", async () => {
    const calls = fakeSupabase({ [ORGANISATIONS]: [200, [SAVED]] });
    expect((await send("GET", "/organisation", { token })).json()).toEqual(SAVED);
    expect(params(calls[0]).get("select")).toBe(Object.keys(SAVED).join());
  });

  test("is a 404 for someone without one", async () => {
    fakeSupabase({ [ORGANISATIONS]: [200, []] });
    const answer = await send("GET", "/organisation", { token });
    expect([answer.statusCode, answer.json()]).toEqual([404, { error: "Your organisation was not found." }]);
  });

  test("is changed by an admin: only the name and the contact details, and only this one", async () => {
    const calls = fakeSupabase({ ...signedInAs("Admin"), [ORGANISATIONS]: [200, [SAVED]] });
    const body = {
      ...DETAILS, organisation_name: " Sunrise Media ", email: " Hello@Sunrise.in ", whatsapp: " ",
      id: "x", logo_url: "https://x.co/a.png", task_prefix: "X", is_active: false, last_task_number: 0,
    };
    const answer = await send("PUT", "/organisation", { token, body });
    expect([answer.statusCode, answer.json()]).toEqual([200, SAVED]);
    const change = calls.find((call) => call.method === "PATCH");
    expect(change.body).toEqual(DETAILS);
    expect(params(change).get("id")).toBe(`eq.${ORGANISATION_ID}`);
  });

  test("is not changed by anyone else", async () => {
    for (const role of ["Manager", null]) {
      const calls = fakeSupabase(signedInAs(role));
      const answer = await send("PUT", "/organisation", { token, body: DETAILS });
      expect([answer.statusCode, answer.json()]).toEqual([403, { error: "Only an admin can change the organisation." }]);
      expect(calls.some((call) => call.method === "PATCH")).toBe(false);
    }
  });

  test("keeps a name, and takes no email that is not one", async () => {
    const calls = fakeSupabase(signedInAs("Admin"));
    const problems = [
      [{ organisation_name: " " }, "Organisation name is required."],
      [{ email: "hello" }, "Enter a valid email address."],
    ];
    for (const [change, error] of problems) {
      const answer = await send("PUT", "/organisation", { token, body: { ...DETAILS, ...change } });
      expect([answer.statusCode, answer.json()]).toEqual([400, { error }]);
    }
    expect(calls.some((call) => call.method === "PATCH")).toBe(false);
  });
});

describe("deleting the own organisation", () => {
  const DELETE = "/rest/v1/rpc/dc_delete_organisation";
  const DELETE_FILES = "/rest/v1/rpc/dc_delete_organisation_files";
  const LEFTOVERS = "/rest/v1/rpc/dc_leftover_task_files";
  const TASK_FILES = "DELETE /storage/v1/object/task-files";
  const LOGO = "DELETE /storage/v1/object/organisation-logos";
  const STORAGE_DOWN = [500, { statusCode: "500", message: "raw storage text" }];
  const NO_FILES = { [DELETE_FILES]: [200, null], [LEFTOVERS]: [200, []], [LOGO]: [200, []] };
  const remove = (body) => send("DELETE", "/organisation", { token, body });
  const getChanges = (calls) => calls.filter(({ method }) => method !== "GET").map(({ path }) => path);

  test("sends the name as it was typed, and closes the open screens of its people", async () => {
    const readMessages = catchMessages();
    const calls = fakeSupabase({ ...signedInAs("Admin"), ...NO_FILES, [DELETE]: [200, null] });
    const answer = await remove({ organisation_name: " sunrise Media", id: "x" });
    expect([answer.statusCode, answer.json()]).toEqual([200, { success: true }]);
    expect(calls.find((call) => call.path === DELETE).body).toEqual({ p_organisation_name: " sunrise Media" });
    expect(await readMessages()).toEqual([[ORGANISATION_ID, "roles-changed"]]);
  });

  test("is refused for everyone but an admin, and without a name", async () => {
    for (const [role, body, status, error] of [
      ["Manager", { organisation_name: "Sunrise Media" }, 403, "Only an admin can delete the organisation."],
      [null, { organisation_name: "Sunrise Media" }, 403, "Only an admin can delete the organisation."],
      ["Admin", {}, 400, "Organisation name is required."],
      ["Admin", { organisation_name: 5 }, 400, "Organisation name is required."],
    ]) {
      const calls = fakeSupabase(signedInAs(role));
      const answer = await remove(body);
      expect([answer.statusCode, answer.json()]).toEqual([status, { error }]);
      expect(calls.some((call) => call.path === DELETE)).toBe(false);
    }
  });

  test("passes on why the database refuses, and tells nobody", async () => {
    const readMessages = catchMessages();
    const message = "This organisation can't be deleted in the app.";
    const calls = fakeSupabase({ ...signedInAs("Admin"), [DELETE_FILES]: [400, { code: "P0001", message, details: null }] });
    const answer = await remove({ organisation_name: "Sunrise Media" });
    expect([answer.statusCode, answer.json()]).toEqual([400, { error: message }]);
    expect(getChanges(calls)).toEqual([DELETE_FILES]); // no file is touched
    expect(await readMessages()).toEqual([]);
  });

  test("removes all files and the logo before the organisation", async () => {
    const path = `${ORGANISATION_ID}/f1`;
    const answers = { ...signedInAs("Admin"), ...NO_FILES, [TASK_FILES]: [200, [{ name: path }]], [DELETE]: [200, null] };
    // Two times there are files, then none
    let batches = 2;
    Object.defineProperty(answers, LEFTOVERS, { enumerable: true, get: () => [200, batches-- > 0 ? [path] : []] });
    const calls = fakeSupabase(answers);
    expect((await remove({ organisation_name: "Sunrise Media" })).statusCode).toBe(200);

    const storage = "/storage/v1/object";
    expect(getChanges(calls)).toEqual([
      DELETE_FILES, LEFTOVERS, `${storage}/task-files`, LEFTOVERS, `${storage}/task-files`, LEFTOVERS, `${storage}/organisation-logos`, DELETE]);
    expect(calls.find((call) => call.path === `${storage}/organisation-logos`).body).toEqual({ prefixes: [ORGANISATION_ID] });
  });

  test("keeps the organisation when storage fails or removes nothing", async () => {
    const readMessages = catchMessages();
    const withFile = { [LEFTOVERS]: [200, [`${ORGANISATION_ID}/f1`]] };
    for (const problem of [
      { ...withFile, [TASK_FILES]: STORAGE_DOWN },
      { ...withFile, [TASK_FILES]: [200, []] },
      { [LOGO]: STORAGE_DOWN },
    ]) {
      const calls = fakeSupabase({ ...signedInAs("Admin"), ...NO_FILES, [DELETE]: [200, null], ...problem });
      const answer = await remove({ organisation_name: "Sunrise Media" });
      expect([answer.statusCode, answer.json()]).toEqual([
        502, { error: "Not all files could be deleted, so the organisation is still here. Try again." }]);
      expect(getChanges(calls)).not.toContain(DELETE);
    }
    expect(await readMessages()).toEqual([]);
  });
});
