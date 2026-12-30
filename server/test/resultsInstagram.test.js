import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const PROFILE = "6f1c1d5e-0000-4000-8000-0000000000b1";
const ACCOUNT = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const get = (path) => send("GET", `/results/${path}`, { token });

const PROFILES = "/rest/v1/dc_growth_organic_profiles";
const POSTS = "/rest/v1/dc_growth_organic_posts";
const FOLLOWERS = "/rest/v1/dc_growth_organic_daily_followers";
const callsTo = (calls, start) => calls.filter((call) => call.path.startsWith(start));
const profile = { username: "shop", organic_account_id: ACCOUNT };

test("nobody gets in without a login", async () => {
  const calls = fakeSupabase();
  for (const path of ["instagram-profiles", `instagram-posts?profile_id=${PROFILE}`, "instagram-posts/1", `instagram-followers?profile_id=${PROFILE}`]) {
    expect((await send("GET", `/results/${path}`)).statusCode).toBe(401);
  }
  expect(calls).toHaveLength(0);
});

test("the profiles come by name, as far as the database lets this user see them", async () => {
  const calls = fakeSupabase({ [PROFILES]: [200, [{ id: PROFILE }]] });
  expect((await get("instagram-profiles")).json()).toEqual([{ id: PROFILE }]);
  expect(params(calls[0]).get("order")).toBe("username.asc,id.asc");
});

describe.each([
  ["instagram-posts", POSTS, "created_at", ["gte.2026-12-01T00:00:00.000Z", "lte.2026-12-31T23:59:59.999Z"]],
  ["instagram-followers", FOLLOWERS, "date", ["gte.2026-12-01", "lte.2026-12-31"]],
])("%s", (address, table, column, [first, last]) => {
  const path = `${address}?profile_id=${PROFILE}`;
  const answers = { [PROFILES]: [200, profile], [table]: [200, []] };

  test("a period includes its first and last day", async () => {
    const calls = fakeSupabase(answers);
    await get(`${path}&from=2026-12-01&to=2026-12-31`);
    const [call] = callsTo(calls, table);
    expect(params(call).getAll(column)).toEqual([first, last]);
    expect(params(call).get("account_id")).toBe(`eq.${PROFILE}`);
  });

  test("without a period everything counts", async () => {
    const calls = fakeSupabase(answers);
    await get(path);
    expect(params(callsTo(calls, table)[0]).has(column)).toBe(false);
  });

  test("only the day that is given narrows the list", async () => {
    const fromCalls = fakeSupabase(answers);
    await get(`${path}&from=2026-12-01`);
    expect(params(callsTo(fromCalls, table)[0]).getAll(column)).toEqual([first]);

    const toCalls = fakeSupabase(answers);
    await get(`${path}&to=2026-12-31`);
    expect(params(callsTo(toCalls, table)[0]).getAll(column)).toEqual([last]);
  });

  test("a missing or hidden profile is a 404, not an empty list", async () => {
    fakeSupabase({ [PROFILES]: [200, []], [table]: [200, []] });
    expect((await get(path)).statusCode).toBe(404);
  });

  test("a wrong profile or period is refused", async () => {
    const calls = fakeSupabase();
    for (const wrong of [address, `${address}?profile_id=shop`, `${path}&from=yesterday`, `${path}&to=`]) {
      expect((await get(wrong)).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("reads past the first 1,000 rows", async () => {
    const page = Array.from({ length: 1000 }, (_, id) => ({ id }));
    const calls = fakeSupabase({ [PROFILES]: [200, profile], [table]: [200, page] });
    // The second page is short, so the reading stops there
    const answer = globalThis.fetch;
    globalThis.fetch = async (input, options) => {
      const res = await answer(input, options);
      return String(input).includes("offset=1000") ? Response.json([{ id: 1000 }]) : res;
    };
    expect((await get(path)).json()).toHaveLength(1001);
    expect(callsTo(calls, table)).toHaveLength(2);
  });
});

test("posts are newest first in a steady order, and an unknown number of reposts is 0", async () => {
  const calls = fakeSupabase({ [PROFILES]: [200, profile], [POSTS]: [200, [{ id: 7, reposts: null, post_thumbnail: null }]] });
  const [post] = (await get(`instagram-posts?profile_id=${PROFILE}`)).json();
  expect(post).toEqual({ id: 7, reposts: 0, post_thumbnail: null });
  expect(params(callsTo(calls, POSTS)[0]).get("order")).toBe("created_at.desc,id.desc");
});

describe("the page of one post", () => {
  const post = (id) => ({ id, account_id: PROFILE, reposts: 1 });
  const answers = (id) => ({
    [`${POSTS}?select=id&`]: [200, [{ id: 9 }, { id: 8 }, { id: 7 }]],
    [POSTS]: [200, post(id)],
    [PROFILES]: [200, profile],
  });

  test("previous is the newer post and next the older one", async () => {
    fakeSupabase(answers(8));
    expect((await get("instagram-posts/8")).json()).toEqual({ post: post(8), profile, previous_id: 9, next_id: 7 });
  });

  test("the newest has no previous and the oldest no next", async () => {
    fakeSupabase(answers(9));
    expect((await get("instagram-posts/9")).json()).toMatchObject({ previous_id: null, next_id: 8 });
    fakeSupabase(answers(7));
    expect((await get("instagram-posts/7")).json()).toMatchObject({ previous_id: 8, next_id: null });
  });

  test("a missing, hidden or broken post is a 404", async () => {
    const calls = fakeSupabase({ [POSTS]: [200, []] });
    expect((await get("instagram-posts/8")).statusCode).toBe(404);
    expect((await get("instagram-posts/first")).statusCode).toBe(404);
    expect(calls).toHaveLength(1);
  });
});
