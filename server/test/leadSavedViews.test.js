import { expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const MEMBER_ID = "33333333-3333-4333-8333-333333333333";
const VIEW_ID = "44444444-4444-4444-8444-444444444444";
const VIEWS = "/rest/v1/dc_crm_saved_views";
const MEMBER = { "/rest/v1/dc_profiles": [200, { team_member_id: MEMBER_ID }] };

test("gives the views, oldest first", async () => {
  const calls = fakeSupabase({ [VIEWS]: [200, [{ id: VIEW_ID, name: "Hot", query: "stage=new" }]] });
  expect((await send("GET", "/lead-saved-views", { token })).json()).toHaveLength(1);
  expect(calls[0].path).toContain("order=created_at.asc");
  expect((await send("GET", "/lead-saved-views")).statusCode).toBe(401);
});

test("saves a view for the signed-in member. A view without filters is fine", async () => {
  const calls = fakeSupabase({ ...MEMBER, [VIEWS]: [201, null] });
  const body = { name: " Hot ", query: "", team_member_id: "someone else" };
  expect((await send("POST", "/lead-saved-views", { token, body })).statusCode).toBe(201);
  expect(calls.at(-1).body).toEqual({ team_member_id: MEMBER_ID, name: "Hot", query: "" });
});

test("needs a name, a query and a team member", async () => {
  const save = (body) => send("POST", "/lead-saved-views", { token, body });
  expect((await save({ name: " ", query: "" })).statusCode).toBe(400);
  expect((await save({ name: "Hot" })).statusCode).toBe(400);
  fakeSupabase({ "/rest/v1/dc_profiles": [200, { team_member_id: null }] });
  expect((await save({ name: "Hot", query: "" })).statusCode).toBe(403);
});

test("deletes a view, and answers 404 when it is gone or someone else's", async () => {
  fakeSupabase({ [VIEWS]: [200, [{ id: VIEW_ID }]] });
  expect((await send("DELETE", `/lead-saved-views/${VIEW_ID}`, { token })).statusCode).toBe(200);
  fakeSupabase({ [VIEWS]: [200, []] });
  expect((await send("DELETE", `/lead-saved-views/${VIEW_ID}`, { token })).statusCode).toBe(404);
});
