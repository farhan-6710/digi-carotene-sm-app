import { expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken();
const ME = { "/rest/v1/dc_profiles": [200, [{ team_member_id: ID, team_members: memberWith(ID, "Admin") }]] };
const row = (id) => ({ id, team: [] });

test.each([
  ["/clients", "dc_clients", "client_name.asc,id.asc"],
  ["/projects/sm", "dc_sm_projects", "project_name.asc,id.asc"],
  ["/projects/sm?all=true", "dc_sm_projects", "project_name.asc,id.asc"],
  ["/projects/dev", "dc_dev_projects", "updated_at.desc,id.asc"],
  [`/projects/dev?client_id=${ID}`, "dc_dev_projects", "project_name.asc,id.asc"],
  ["/projects/other", "dc_other_projects", "updated_at.desc,id.asc"],
  [`/projects/other?client_id=${ID}`, "dc_other_projects", "project_name.asc,id.asc"],
  ["/todos", "dc_team_todos", "eta_date.asc,eta_time.asc,id.asc"],
])("%s goes on past 1,000 rows, in an order that stays the same", async (address, table, order) => {
  const pages = { 0: Array.from({ length: 1000 }, (_, index) => row(`first ${index}`)), 1000: [row("last")] };
  fakeSupabase(ME);
  const answerOthers = globalThis.fetch;
  const orders = [];
  vi.stubGlobal("fetch", async (input, options) => {
    const { pathname, searchParams } = new URL(input);
    if (!pathname.endsWith(`/${table}`)) return answerOthers(input, options);
    orders.push(searchParams.get("order"));
    return Response.json(pages[searchParams.get("offset")]);
  });

  const rows = (await send("GET", address, { token })).json();
  expect([rows.length, rows.at(-1).id]).toEqual([1001, "last"]);
  expect(orders).toEqual([order, order]);
});
