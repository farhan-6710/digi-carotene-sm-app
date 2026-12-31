import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send, USER_ID } from "./testApp";

const PROFILES = "/rest/v1/dc_profiles";
const TEAM = { id: USER_ID, role: "team", client_id: null, team_member_id: "m1", is_app_owner: false };
const CLIENT = { id: USER_ID, role: "client", client_id: "c1", team_member_id: null, is_app_owner: false };

const ROLE = { id: "r1", name: "Writer", is_admin: false, permissions: { posts: { read: "own" } } };

const ORGANISATION = { id: "o1", organisation_name: "Sunrise Media", logo_url: null };
const PAUSED = "/rest/v1/rpc/dc_is_organisation_paused";
const NO_ACCESS = { id: USER_ID, role: "user", client_id: null, team_member_id: null, is_app_owner: false, access: null, organisation: null };

const token = await makeToken();

describe("the profile", () => {
  test("needs a login", async () => {
    const calls = fakeSupabase();
    expect((await send("GET", "/profile")).statusCode).toBe(401);
    expect(calls).toHaveLength(0);
  });

  test("is the signed-in user's own, with what their role may do", async () => {
    const calls = fakeSupabase({ [PROFILES]: [200, [{ ...TEAM, team_members: { role: ROLE, organisation: ORGANISATION } }]] });
    const answer = await send("GET", "/profile", { token });
    expect(answer.json()).toEqual({
      ...TEAM,
      access: { role_id: "r1", role_name: "Writer", is_admin: false, permissions: { posts: { read: "own" } } },
      organisation: ORGANISATION,
      is_organisation_paused: false,
    });
    expect(calls).toHaveLength(1);
    expect(new URL(calls[0].path, "http://supabase").searchParams.get("id")).toBe(`eq.${USER_ID}`);
  });

  test("of a team member without a role allows nothing", async () => {
    fakeSupabase({ [PROFILES]: [200, [{ ...TEAM, team_members: { role: null } }]] });
    expect((await send("GET", "/profile", { token })).json().access).toEqual({
      role_id: null, role_name: null, is_admin: false, permissions: {},
    });
  });

  test("of a client has no access of the team", async () => {
    fakeSupabase({ [PROFILES]: [200, [{ ...CLIENT, team_members: null, clients: { is_active: true, organisation: ORGANISATION } }]] });
    expect((await send("GET", "/profile", { token })).json()).toEqual({
      ...CLIENT, access: null, organisation: ORGANISATION, is_organisation_paused: false,
    });
  });

  test.each([
    ["the client is inactive", { is_active: false, organisation: ORGANISATION }],
    ["the database hides the client", null],
  ])("opens no portal when %s", async (_case, clients) => {
    fakeSupabase({ [PROFILES]: [200, [{ ...CLIENT, team_members: null, clients }]], [PAUSED]: [200, false] });
    const answer = await send("GET", "/profile", { token });
    expect(answer.json()).toEqual({ ...NO_ACCESS, is_organisation_paused: false });
  });

  test.each([
    ["a team member", TEAM],
    ["a client", CLIENT],
  ])("of %s of a paused organisation opens no portal, and says why", async (_who, profile) => {
    fakeSupabase({ [PROFILES]: [200, [{ ...profile, team_members: null, clients: null }]], [PAUSED]: [200, true] });
    const answer = await send("GET", "/profile", { token });
    expect(answer.json()).toEqual({ ...NO_ACCESS, is_organisation_paused: true });
  });

  test("of someone who waits for access asks nothing more", async () => {
    const waiting = { id: USER_ID, role: "user", client_id: null, team_member_id: null, is_app_owner: false };
    const calls = fakeSupabase({ [PROFILES]: [200, [{ ...waiting, team_members: null, clients: null }]] });
    expect((await send("GET", "/profile", { token })).json()).toEqual({ ...NO_ACCESS, is_organisation_paused: false });
    expect(calls).toHaveLength(1);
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
