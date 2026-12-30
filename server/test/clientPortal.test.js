import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [OWN, OTHER, CLIENT, OTHER_CLIENT] = ["e1", "e2", "c1", "c2"].map(id);

const row = (rowId, client_id) => ({ id: rowId, client_id, project_id: rowId, status: "active", team: [], contents: [] });
const ROWS = [row(OWN, CLIENT), row(OTHER, OTHER_CLIENT)];
const TABLES = ["dc_clients", "dc_sm_projects", "dc_dev_projects", "dc_other_projects", "dc_production_plans", "dc_posts"];
const LISTS = ["/projects/sm", "/projects/dev", "/projects/other", "/production-plans", "/posts"];

const token = await makeToken();
const get = (url) => send("GET", url, { token });

// True when a filter of our query, such as "eq.1" or "in.(1,2)", lets this value through
const isMatch = (filter, value) => !filter || filter === `eq.${value}` || (filter.startsWith("in.") && filter.includes(value));

// Stands in for Supabase with a client login: row level security gives only the rows of their own client,
// and the filters of our query narrow them. Returns the login that each query carried
function fakeClientLogin() {
  fakeSupabase({ "/rest/v1/dc_profiles": [200, [{ client_id: CLIENT, team_members: null }]], "/rest/v1/": [200, []] });
  const fakeFetch = globalThis.fetch;
  const logins = [];

  vi.stubGlobal("fetch", async (input, options) => {
    const { pathname, searchParams } = new URL(input);
    if (pathname.startsWith("/rest/")) logins.push(new Headers(options.headers).get("authorization"));
    const table = pathname.split("/").at(-1);
    if (!TABLES.includes(table)) return fakeFetch(input, options);

    const allowed = table === "dc_clients" ? [{ id: CLIENT }] : ROWS.filter((item) => item.client_id === CLIENT);
    const columns = ["id", "client_id", "project_id"];
    const ofClient = searchParams.get("client_project.client_id"); // for posts, whose project has the client
    return Response.json(
      allowed.filter(
        (item) =>
          columns.every((column) => isMatch(searchParams.get(column), item[column])) && isMatch(ofClient, item.client_id),
      ),
    );
  });
  return logins;
}

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("a client login", () => {
  test.each(LISTS)("gets its own work from %s, asked with its own login", async (url) => {
    const logins = fakeClientLogin();
    const answer = await get(`${url}?client_id=${CLIENT}`);
    expect(answer.statusCode).toBe(200);
    expect(answer.json().map((item) => item.id)).toEqual([OWN]);
    expect(new Set(logins)).toEqual(new Set([`Bearer ${token}`]));
  });

  test.each(LISTS)("gets an empty list from %s for another client", async (url) => {
    fakeClientLogin();
    const answer = await get(`${url}?client_id=${OTHER_CLIENT}`);
    expect([answer.statusCode, answer.json()]).toEqual([200, []]);
  });

  test("never gets more than its own work when it names no client", async () => {
    fakeClientLogin();
    for (const url of [...LISTS, "/projects/sm?all=true"]) {
      const answer = await get(url);
      expect(answer.statusCode).toBe(200);
      expect(answer.json().map((item) => item.id)).not.toContain(OTHER);
    }
  });

  test("opens its own record, projects and plans, and gets a 404 for those of another client", async () => {
    fakeClientLogin();
    expect((await get(`/clients/${CLIENT}`)).json()).toEqual({ id: CLIENT });
    expect((await get(`/clients/${OTHER_CLIENT}`)).statusCode).toBe(404);
    for (const url of ["/projects/sm", "/projects/dev", "/projects/other", "/production-plans"]) {
      expect((await get(`${url}/${OWN}`)).json()).toMatchObject({ id: OWN, client_id: CLIENT });
      expect((await get(`${url}/${OTHER}`)).statusCode).toBe(404);
    }
  });

  test("gets no posts of a project of another client", async () => {
    fakeClientLogin();
    expect((await get(`/posts?project_id=${OWN}`)).json()).toHaveLength(1);
    expect((await get(`/posts?project_id=${OTHER}`)).json()).toEqual([]);
  });
});

test("the lists of a client need a login", async () => {
  fakeSupabase();
  for (const url of LISTS) {
    expect((await send("GET", `${url}?client_id=${CLIENT}`)).statusCode).toBe(401);
  }
});
