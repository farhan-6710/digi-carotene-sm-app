import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { catchMessages } from "./catchMessages";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [SHOOT, PLAN, CLIENT, MEMBER] = ["e1", "e2", "c1", "a1"].map(id);

const SHOOTS = "/rest/v1/dc_shoot_bookings";
const PLANS = "/rest/v1/dc_production_plans";
const PROFILES = "/rest/v1/dc_profiles";
const BUSY = "/rest/v1/rpc/dc_fetch_shoot_busy_slots";
const SHOOT_ADDRESS = `/shoot-bookings/${SHOOT}`;

const token = await makeToken({ expires: "10 years" }); // the tests change the clock
const member = (role) => ({ [PROFILES]: [200, [{ team_members: memberWith(MEMBER, role) }]] });
const client = { [PROFILES]: [200, [{ client_id: CLIENT, team_members: null, clients: { is_active: true } }]] };
const taken = (shoot_date, start_time, end_time) => ({ shoot_date, start_time, end_time });
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const writes = (calls) => calls.filter((call) => call.method !== "GET" && !call.path.startsWith(BUSY));

const FORM = {
  shoot_date: "2026-03-11",
  start_time: "10:00",
  end_time: "11:00",
  production_plan_id: "",
  notes: " Bring lights ",
};
const SAVED = { shoot_date: "2026-03-11", start_time: "10:00:00", end_time: "11:00:00", status: "booked" };

// 9:10 in the morning in India
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T03:40:00Z") });
});
afterEach(() => vi.useRealTimers());

describe("reading shoots", () => {
  test("latest first, with short times and the names of client and plan", async () => {
    const row = { id: SHOOT, ...SAVED, clients: { client_name: "Acme" }, production_plans: null };
    const calls = fakeSupabase({ [SHOOTS]: [200, [row]] });
    expect((await send("GET", "/shoot-bookings", { token })).json()).toEqual([
      { id: SHOOT, ...SAVED, start_time: "10:00", end_time: "11:00", client_name: "Acme", plan_name: null },
    ]);
    expect(params(calls[0]).get("order")).toBe("shoot_date.desc,start_time.desc,id.asc");
  });

  test("the taken times of the bookable days", async () => {
    const calls = fakeSupabase({ [BUSY]: [200, [taken("2026-03-11", "10:00:00", "11:00:00")]] });
    expect((await send("GET", "/shoot-bookings/busy-slots", { token })).json()).toEqual([
      { date: "2026-03-11", start: "10:00", end: "11:00" },
    ]);
    expect(calls[0].body).toEqual({ p_from: "2026-03-10", p_to: "2026-05-08" });
  });
});

describe("booking a shoot", () => {
  const book = (body = {}) => send("POST", "/shoot-bookings", { token, body: { ...FORM, ...body } });

  test("a client books for themselves, whatever client the request names", async () => {
    const calls = fakeSupabase({ ...client, [BUSY]: [200, []], [SHOOTS]: [201, null] });
    expect((await book({ client_id: MEMBER })).statusCode).toBe(201);
    expect(writes(calls)[0].body).toEqual({
      ...FORM,
      client_id: CLIENT,
      production_plan_id: null,
      notes: "Bring lights",
    });
  });

  test("needs a date and times, the login of an active client, and a plan of that client", async () => {
    for (const [answers, body, status] of [
      [client, { end_time: "" }, 400],
      [{ [PROFILES]: [200, [{ client_id: null }]] }, {}, 403],
      [{ [PROFILES]: [200, [{ client_id: CLIENT, clients: { is_active: false } }]] }, {}, 403],
      [{ ...client, [PLANS]: [200, []] }, { production_plan_id: PLAN }, 400],
      [client, { production_plan_id: "x" }, 400],
    ]) {
      const calls = fakeSupabase({ ...answers, [BUSY]: [200, []] });
      expect((await book(body)).statusCode).toBe(status);
      expect(writes(calls)).toEqual([]);
    }
  });

  test("not on a taken time, also when someone else was a moment faster", async () => {
    const calls = fakeSupabase({ ...client, [BUSY]: [200, [taken("2026-03-11", "10:00:00", "11:00:00")]] });
    const res = await book();
    expect([res.statusCode, res.json().error]).toEqual([409, "That start time is no longer available."]);
    expect(writes(calls)).toEqual([]);

    fakeSupabase({ ...client, [BUSY]: [200, []], [SHOOTS]: [400, { code: "23P01", message: "overlap" }] });
    const late = await book();
    expect([late.statusCode, late.json().error]).toEqual([
      409,
      "That time was just booked by someone else. Please pick another slot.",
    ]);
  });
});

describe("changing a shoot", () => {
  const change = (body = {}) => send("PUT", SHOOT_ADDRESS, { token, body: { ...FORM, ...body } });
  const answers = (saved = {}) => ({
    ...member("Manager"),
    [BUSY]: [200, [taken("2026-03-11", "10:00:00", "11:00:00")]],
    [`GET ${SHOOTS}`]: [200, [{ ...SAVED, ...saved }]],
    [SHOOTS]: [200, [{ id: SHOOT }]],
  });

  test("only admins and managers", async () => {
    for (const who of [client, member("Editor/Designer")]) {
      fakeSupabase(who);
      expect((await change()).statusCode).toBe(403);
    }
  });

  test("the notes alone, also of a shoot that is over", async () => {
    const calls = fakeSupabase(answers({ status: "completed" }));
    expect((await change({ notes: " " })).statusCode).toBe(200);
    expect(writes(calls)[0].body).toEqual({ notes: null });
  });

  test("the time of an upcoming shoot, where its own time does not count as taken", async () => {
    const calls = fakeSupabase(answers());
    expect((await change({ start_time: "10:30" })).statusCode).toBe(200);
    expect(writes(calls)[0].body).toMatchObject({ start_time: "10:30", end_time: "11:00" });
  });

  test("not the time of one that is over or has started", async () => {
    for (const saved of [{ status: "cancelled" }, { shoot_date: "2026-03-10", start_time: "09:00:00" }]) {
      const calls = fakeSupabase(answers(saved));
      expect((await change({ start_time: "10:30" })).statusCode).toBe(400);
      expect(writes(calls)).toEqual([]);
    }
  });

  test("not to a time that another shoot has, or that someone else took a moment earlier", async () => {
    const other = taken("2026-03-11", "14:00:00", "15:00:00");
    const calls = fakeSupabase({ ...answers(), [BUSY]: [200, [other]] });
    const res = await change({ start_time: "14:30", end_time: "15:30" });
    expect([res.statusCode, res.json().error]).toEqual([409, "That start time is no longer available."]);
    expect(writes(calls)).toEqual([]);

    fakeSupabase({ ...answers(), [SHOOTS]: [400, { code: "23P01", message: "overlap" }] });
    const late = await change({ start_time: "10:30" });
    expect([late.statusCode, late.json().error]).toEqual([
      409,
      "That time was just booked by someone else. Please pick another slot.",
    ]);
  });

  test("needs a date and times, and a shoot that is there and may be changed", async () => {
    for (const [changed, body, status] of [
      [{}, { end_time: "" }, 400],
      [{ [`GET ${SHOOTS}`]: [200, []] }, {}, 404],
      [{ [SHOOTS]: [200, []] }, {}, 404],
    ]) {
      fakeSupabase({ ...answers(), ...changed });
      expect((await change(body)).statusCode).toBe(status);
    }
  });
});

describe("the status of a shoot", () => {
  const mark = (status) => send("PUT", `${SHOOT_ADDRESS}/status`, { token, body: { status } });
  const booked = { [`GET ${SHOOTS}`]: [200, [SAVED]], [SHOOTS]: [200, [{ id: SHOOT }]] };
  const started = { ...booked, [`GET ${SHOOTS}`]: [200, [{ ...SAVED, shoot_date: "2026-03-09" }]] };

  test("a manager completes or cancels, a client only cancels before it starts", async () => {
    for (const [answers, status, wanted] of [
      [{ ...member("Manager"), ...started }, "completed", 200],
      [{ ...member("Admin"), ...started }, "cancelled", 200],
      [{ ...member("Editor/Designer"), ...booked }, "cancelled", 403],
      [{ ...client, ...booked }, "cancelled", 200],
      [{ ...client, ...booked }, "completed", 403],
      [{ ...client, ...started }, "cancelled", 409],
      [{ ...member("Admin"), ...booked }, "booked", 400],
    ]) {
      fakeSupabase(answers);
      expect((await mark(status)).statusCode).toBe(wanted);
    }
  });

  test("only a booked shoot changes", async () => {
    const calls = fakeSupabase({ ...member("Admin"), [`GET ${SHOOTS}`]: [200, [SAVED]], [SHOOTS]: [200, []] });
    expect((await mark("completed")).statusCode).toBe(409);
    expect(params(writes(calls)[0]).get("status")).toBe("eq.booked");
  });
});

test("a delete that removed nothing is not a success, and open pages are not told", async () => {
  const readMessages = catchMessages();
  fakeSupabase({ [SHOOTS]: [200, []] });
  expect((await send("DELETE", SHOOT_ADDRESS, { token })).statusCode).toBe(404);
  expect(await readMessages()).toEqual([]);
  fakeSupabase({ [SHOOTS]: [200, [{ id: SHOOT }]] });
  expect((await send("DELETE", SHOOT_ADDRESS, { token })).statusCode).toBe(200);
});
