import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callTo = (calls, table) => params(calls.find((call) => call.path.startsWith(`/rest/v1/${table}`)));
const search = (q) => send("GET", `/search?q=${encodeURIComponent(q)}`, { token });

const NOTHING = { tasks: [], people: [], projects: [], clients: [], leads: [] };

describe("the search in the header", () => {
  test("needs a login", async () => {
    fakeSupabase();
    expect((await send("GET", "/search?q=site")).statusCode).toBe(401);
  });

  test("finds tasks, people, projects with their kind, clients and leads", async () => {
    fakeSupabase({
      "/rest/v1/tasks": [200, [{ id: "t", key: "DC-1", title: "Site", status: "todo" }]],
      "/rest/v1/dev_projects": [200, [{ id: "p", project_name: "Site" }]],
      "/rest/v1/clients": [200, [{ id: "c", client_name: "Site Co" }]],
      "/rest/v1/leads": [200, [{ id: "l", name: "Asha", company: "Site Ltd" }]],
      "/rest/v1/": [200, []],
    });
    expect((await search("site")).json()).toEqual({
      tasks: [{ id: "t", key: "DC-1", title: "Site", status: "todo" }],
      people: [],
      projects: [{ id: "p", project_name: "Site", kind: "dev" }],
      clients: [{ id: "c", client_name: "Site Co" }],
      leads: [{ id: "l", name: "Asha", company: "Site Ltd" }],
    });
  });

  test("leaves out deleted tasks and leads, and asks only for the columns of the list", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, []] });
    await search("site");
    expect([callTo(calls, "tasks").get("deleted_at"), callTo(calls, "tasks").get("limit")]).toEqual(["is.null", "8"]);
    expect([callTo(calls, "leads").get("deleted_at"), callTo(calls, "leads").get("select")]).toEqual(["is.null", "id,name,company"]);
    expect(callTo(calls, "clients").get("select")).toBe("id,client_name");
  });

  test("searches with the login of the user, so the database decides what they may see", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, []] });
    await search("site");
    expect(calls.map((call) => call.path.split("?")[0]).sort()).toEqual([
      "/rest/v1/clients", "/rest/v1/dev_projects", "/rest/v1/leads", "/rest/v1/other_projects", "/rest/v1/sm_projects",
      "/rest/v1/tasks", "/rest/v1/team_members",
    ]);
  });

  test("the typed text never changes a filter", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, []] });
    await search('a%b_c\\,(d)*"e');
    const pattern = "%a b\\_c d e%";
    expect(callTo(calls, "tasks").get("or")).toBe(
      `(key.ilike.${pattern},title.ilike.${pattern},description.ilike.${pattern})`,
    );
    expect(callTo(calls, "clients").get("or")).toBe(`(client_name.ilike.${pattern},primary_contact_name.ilike.${pattern})`);
    expect(callTo(calls, "leads").get("or")).toBe(`(name.ilike.${pattern},company.ilike.${pattern})`);
  });

  test("too little text finds nothing and asks nothing", async () => {
    const calls = fakeSupabase();
    expect((await search("a%")).json()).toEqual(NOTHING);
    expect(calls).toHaveLength(0);
  });
});
