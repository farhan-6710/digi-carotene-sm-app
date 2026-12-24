import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send, USER_ID } from "./testApp";

const PROFILES = "/rest/v1/dc_profiles";
const TEAM = { id: USER_ID, role: "team", client_id: null, team_member_id: "m1" };
const CLIENT = { id: USER_ID, role: "client", client_id: "c1", team_member_id: null };

const token = await makeToken();

describe("the profile", () => {
  test("needs a login", async () => {
    const calls = fakeSupabase();
    expect((await send("GET", "/profile")).statusCode).toBe(401);
    expect(calls).toHaveLength(0);
  });

  test("is the signed-in user's own, with their team role", async () => {
    const calls = fakeSupabase({ [PROFILES]: [200, [{ ...TEAM, team_members: { team_role: "manager" } }]] });
    const answer = await send("GET", "/profile", { token });
    expect(answer.json()).toEqual({ ...TEAM, team_role: "manager" });
    expect(new URL(calls[0].path, "http://supabase").searchParams.get("id")).toBe(`eq.${USER_ID}`);
  });

  test("of a client has no team role", async () => {
    fakeSupabase({ [PROFILES]: [200, [{ ...CLIENT, team_members: null, clients: { is_active: true } }]] });
    expect((await send("GET", "/profile", { token })).json()).toEqual({ ...CLIENT, team_role: null });
  });

  test.each([
    ["the client is inactive", { is_active: false }],
    ["the database hides the client", null],
  ])("opens no portal when %s", async (_case, clients) => {
    fakeSupabase({ [PROFILES]: [200, [{ ...CLIENT, team_members: null, clients }]] });
    const answer = await send("GET", "/profile", { token });
    expect(answer.json()).toEqual({ id: USER_ID, role: "user", client_id: null, team_member_id: null, team_role: null });
  });

  test("that does not exist is a 404", async () => {
    fakeSupabase({ [PROFILES]: [200, []] });
    expect((await send("GET", "/profile", { token })).statusCode).toBe(404);
  });
});

test("an address that does not exist is a 404", async () => {
  fakeSupabase();
  const answer = await send("GET", "/nothing-here", { token });
  expect(answer.statusCode).toBe(404);
  expect(answer.json()).toEqual({ error: "This address does not exist." });
});
