import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const ORGANISATIONS = "/rest/v1/dc_organisations";
const OBJECT = `/storage/v1/object/organisation-logos/${ORGANISATION_ID}`;
const REMOVE = "DELETE /storage/v1/object/organisation-logos";
const STORAGE_DOWN = [500, { statusCode: "500", message: "raw storage text" }];
const PNG = Buffer.from("\x89PNG\r\n\x1a\nrest", "latin1");
const JPG = Buffer.from("\xff\xd8\xff\xe0rest", "latin1");
const WEBP = Buffer.from("RIFF\x01\x02\x03\x04WEBPrest", "latin1");

const token = await makeToken();
const signedInAs = (role) => ({ "/rest/v1/dc_profiles": [200, { team_members: role && memberWith("m1", role) }] });
const ADMIN = { ...signedInAs("Admin"), [ORGANISATIONS]: [200, [{ logo_url: "saved" }]], [OBJECT]: [200, { Id: "x", Key: "x" }], [REMOVE]: [200, []] };
const find = (calls, start) => calls.filter(({ method, path }) => `${method} ${path}`.startsWith(start));
const save = (body) => send("PUT", "/organisation/logo", { token, body, type: "application/octet-stream" });
const remove = () => send("DELETE", "/organisation/logo", { token });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("a new logo", () => {
  test.each([["image/png", PNG], ["image/jpeg", JPG], ["image/webp", WEBP]])("can be %s, and replaces the last one", async (type, body) => {
    const calls = fakeSupabase(ADMIN);
    const answer = await save(body);
    expect([answer.statusCode, answer.json()]).toEqual([200, { logo_url: "saved" }]);
    const [upload] = find(calls, `POST ${OBJECT}`);
    expect([upload.headers.get("content-type"), upload.headers.get("x-upsert")]).toEqual([type, "true"]);
    const [change] = find(calls, `PATCH ${ORGANISATIONS}?id=eq.${ORGANISATION_ID}`);
    expect(change.body.logo_url).toMatch(new RegExp(`^https://supabase.test/storage/v1/object/public/organisation-logos/${ORGANISATION_ID}\\?v=\\d+$`));
  });

  test("is refused when it is another kind of file, empty or larger than 1 MB", async () => {
    const calls = fakeSupabase(ADMIN);
    for (const body of [Buffer.from("<svg onload='x'>"), Buffer.from("GIF89a"), Buffer.alloc(0)]) expect((await save(body)).statusCode).toBe(400);
    const answer = await save(Buffer.concat([PNG, Buffer.alloc(1024 * 1024)]));
    expect([answer.statusCode, answer.json()]).toEqual([413, { error: "The file can be at most 1 MB." }]);
    expect(calls).toHaveLength(0);
  });

  test("keeps the old address when storage fails", async () => {
    const calls = fakeSupabase({ ...ADMIN, [OBJECT]: STORAGE_DOWN });
    const answer = await save(PNG);
    expect([answer.statusCode, answer.json()]).toEqual([502, { error: "The logo could not be changed. Try again." }]);
    expect(find(calls, "PATCH")).toHaveLength(0);
  });
});

describe("removing the logo", () => {
  test("takes the file away, then its address", async () => {
    const calls = fakeSupabase(ADMIN);
    expect((await remove()).statusCode).toBe(200);
    expect(find(calls, REMOVE)[0].body).toEqual({ prefixes: [ORGANISATION_ID] });
    expect(find(calls, "PATCH")[0].body).toEqual({ logo_url: null });
  });

  test("changes nothing when storage fails", async () => {
    const calls = fakeSupabase({ ...ADMIN, [REMOVE]: STORAGE_DOWN });
    expect((await remove()).statusCode).toBe(502);
    expect(find(calls, "PATCH")).toHaveLength(0);
  });
});

test("only an admin changes the logo, and only with a login", async () => {
  for (const role of ["Manager", null]) {
    const calls = fakeSupabase({ ...ADMIN, ...signedInAs(role) });
    expect((await save(PNG)).statusCode).toBe(403);
    expect((await remove()).statusCode).toBe(403);
    expect(calls.every((call) => call.method === "GET")).toBe(true);
  }
  expect((await send("PUT", "/organisation/logo")).statusCode).toBe(401);
  expect((await send("DELETE", "/organisation/logo")).statusCode).toBe(401);
});
