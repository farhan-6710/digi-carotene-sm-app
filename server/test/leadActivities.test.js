import { afterEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const LEAD_ID = "11111111-1111-4111-8111-111111111111";
const OWNER_ID = "22222222-2222-4222-8222-222222222222";
const CALL_ID = "33333333-3333-4333-8333-333333333333";
const CALL = { outcome: "connected", duration_minutes: 5, note: " Will call back ", owner_id: OWNER_ID };

afterEach(() => vi.useRealTimers());

describe("logging a call", () => {
  test("saves it as done, with the day and time in India", async () => {
    // 20:30 on the 21st in London is already 02:00 on the 22nd in India
    vi.useFakeTimers({ now: new Date("2026-12-21T20:30:00Z"), toFake: ["Date"] });
    const calls = fakeSupabase({ "/rest/v1/dc_lead_calls": [201, null] });
    const answer = await send("POST", `/leads/${LEAD_ID}/calls`, { token: await makeToken(), body: CALL });
    expect(answer.statusCode).toBe(201);
    expect(calls[0].body).toEqual({
      lead_id: LEAD_ID,
      title: "Call",
      description: "Will call back",
      status: "completed",
      start_date: "2026-12-22",
      start_time: "2:00 AM",
      duration_minutes: 5,
      outcome: "connected",
      owner_id: OWNER_ID,
    });
  });

  test.each([
    [{ outcome: null }, "Pick an outcome from the list."],
    [{ duration_minutes: 0 }, "Call duration must be greater than zero."],
    [{ owner_id: "me" }, "Pick an assignee from the list."],
  ])("refuses %o", async (change, error) => {
    const calls = fakeSupabase();
    const body = { ...CALL, ...change };
    const answer = await send("POST", `/leads/${LEAD_ID}/calls`, { token: await makeToken(), body });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
    expect(calls).toHaveLength(0);
  });
});

describe("logging a call with the next follow-up", () => {
  const FOLLOW_UP = { date: "2026-12-31", time: "11:00 AM", note: "Send prices" };
  const FOLLOW_UPS = "/rest/v1/dc_lead_follow_ups";
  const log = async (follow_up) =>
    send("POST", `/leads/${LEAD_ID}/calls`, { token: await makeToken(), body: { ...CALL, follow_up } });

  test("moves the open follow-up of the lead", async () => {
    const calls = fakeSupabase({ "/rest/v1/dc_lead_calls": [201, null], [FOLLOW_UPS]: [200, [{ id: CALL_ID }]] });
    const answer = await log(FOLLOW_UP);
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ success: true, not_saved: [] });
    expect(calls.at(-1).body).toEqual({ follow_up_date: "2026-12-31", follow_up_time: "11:00 AM", note: "Send prices" });
  });

  test("keeps the call and says what is missing when the follow-up fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase({ "/rest/v1/dc_lead_calls": [201, null], [FOLLOW_UPS]: [500, { message: "down" }] });
    const answer = await log(FOLLOW_UP);
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ success: true, not_saved: ["next follow-up"] });
  });

  test("refuses a wrong day before anything is saved", async () => {
    const calls = fakeSupabase();
    const answer = await log({ ...FOLLOW_UP, date: "soon" });
    expect(answer.statusCode).toBe(400);
    expect(calls).toHaveLength(0);
  });
});

describe("scheduling a meeting", () => {
  const MEETING = {
    title: " Discovery meeting ",
    from_date: "2026-12-31",
    from_time: "11:00 AM",
    to_date: "2026-12-31",
    to_time: "11:30 AM",
    venue: "online",
    meeting_link: " https://meet.google.com/abc ",
    owner_id: null,
    attendee_ids: [OWNER_ID],
  };

  test("saves an open meeting, and nothing that was not asked for", async () => {
    const calls = fakeSupabase({ "/rest/v1/dc_lead_meetings": [201, { attendee_ids: [] }] });
    const body = { ...MEETING, created_by: OWNER_ID };
    const answer = await send("POST", `/leads/${LEAD_ID}/meetings`, { token: await makeToken(), body });
    expect(answer.statusCode).toBe(201);
    expect(calls[0].body).toEqual({
      ...MEETING,
      lead_id: LEAD_ID,
      title: "Discovery meeting",
      status: "pending",
      meeting_link: "https://meet.google.com/abc",
    });
  });

  test.each([
    [{ title: "" }, "Meeting title is required."],
    [{ from_time: "" }, "Pick when the meeting starts and ends."],
    [{ to_date: null }, "Pick when the meeting starts and ends."],
    [{ to_time: "11:00 AM" }, "The meeting must end after it starts."],
    [{ to_time: "9:30 AM" }, "The meeting must end after it starts."],
    [{ to_date: "2026-12-30", to_time: "11:30 PM" }, "The meeting must end after it starts."],
    [{ venue: "moon" }, "Pick a location from the list."],
    [{ meeting_link: "meet.google.com/abc" }, "Enter a full link starting with https://"],
    [{ meeting_link: "javascript:alert(1)" }, "Enter a full link starting with https://"],
    [{ owner_id: "me" }, "Pick an assignee from the list."],
    [{ attendee_ids: ["me"] }, "Pick attendees from the list."],
    [{ attendee_ids: undefined }, "Pick attendees from the list."],
  ])("refuses %o", async (change, error) => {
    const calls = fakeSupabase();
    const body = { ...MEETING, ...change };
    const answer = await send("POST", `/leads/${LEAD_ID}/meetings`, { token: await makeToken(), body });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
    expect(calls).toHaveLength(0);
  });
});

test("a meeting may go on past midnight, into the next day", async () => {
  fakeSupabase({ "/rest/v1/dc_lead_meetings": [201, { attendee_ids: [] }] });
  const times = { from_date: "2026-12-31", from_time: "11:30 PM", to_date: "2027-01-01", to_time: "12:15 AM" };
  const body = { title: "Launch night", ...times, venue: "online", owner_id: null, attendee_ids: [] };
  const answer = await send("POST", `/leads/${LEAD_ID}/meetings`, { token: await makeToken(), body });
  expect(answer.statusCode).toBe(201);
});

describe("adding a task", () => {
  const TASK = { title: "Send the deck", eta_date: "2026-12-31", eta_time: "11:00 AM", priority: "high", owner_id: OWNER_ID };

  test("saves an open task", async () => {
    const calls = fakeSupabase({ "/rest/v1/dc_lead_tasks": [201, null] });
    const answer = await send("POST", `/leads/${LEAD_ID}/tasks`, { token: await makeToken(), body: TASK });
    expect(answer.statusCode).toBe(201);
    expect(calls[0].body).toEqual({ ...TASK, lead_id: LEAD_ID, status: "pending" });
  });

  test.each([
    [{ title: " " }, "Task name is required."],
    [{ eta_date: "soon" }, "Pick when the task is due."],
    [{ priority: "urgent" }, "Pick a priority from the list."],
    [{ owner_id: "me" }, "Pick an assignee from the list."],
  ])("refuses %o", async (change, error) => {
    fakeSupabase();
    const body = { ...TASK, ...change };
    const answer = await send("POST", `/leads/${LEAD_ID}/tasks`, { token: await makeToken(), body });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
  });
});

describe("marking as done and deleting", () => {
  const done = async (kind, body = { status: "completed" }) =>
    send("PUT", `/lead-activities/${kind}/${CALL_ID}/status`, { token: await makeToken(), body });

  test.each([
    ["call", "dc_lead_calls", "completed"],
    ["meeting", "dc_lead_meetings", "completed"],
    ["task", "dc_lead_tasks", "completed"],
    ["follow_up", "dc_lead_follow_ups", "done"],
  ])("a %s gets its own word for done, and no outcome", async (kind, table, status) => {
    const calls = fakeSupabase({ [`/rest/v1/${table}`]: [200, [{ id: CALL_ID }]] });
    expect((await done(kind)).statusCode).toBe(200);
    expect(calls[0].body).toEqual({ status });
  });

  test("a meeting is saved with its result, and other kinds have none", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, [{ id: CALL_ID }]] });
    const body = { status: "completed", result: " They want a proposal " };
    expect((await done("meeting", body)).statusCode).toBe(200);
    expect((await done("task", body)).statusCode).toBe(200);
    expect(calls.map((call) => call.body)).toEqual([
      { status: "completed", description: "They want a proposal" },
      { status: "completed" },
    ]);
  });

  test("a result that is not text changes nothing", async () => {
    const calls = fakeSupabase();
    expect((await done("meeting", { status: "completed", result: { text: "Yes" } })).statusCode).toBe(400);
    expect(calls).toHaveLength(0);
  });

  test("refuses another status and an unknown kind", async () => {
    const calls = fakeSupabase();
    expect((await done("call", { status: "pending" })).statusCode).toBe(400);
    expect((await done("note")).statusCode).toBe(404);
    expect((await done("constructor")).statusCode).toBe(404);
    expect(calls).toHaveLength(0);
  });

  test("deletes one, and answers 404 when nothing changed", async () => {
    const token = await makeToken();
    const calls = fakeSupabase({ "/rest/v1/dc_lead_calls": [200, [{ id: CALL_ID }]] });
    expect((await send("DELETE", `/lead-activities/call/${CALL_ID}`, { token })).statusCode).toBe(200);
    expect(calls[0].method).toBe("DELETE");

    fakeSupabase({ "/rest/v1/": [200, []] });
    expect((await send("DELETE", `/lead-activities/call/${CALL_ID}`, { token })).statusCode).toBe(404);
    expect((await done("task")).statusCode).toBe(404);
  });
});

test("the Work panel gets the tasks, meetings and calls with the name of their lead", async () => {
  const task = { id: "t1", lead_id: LEAD_ID, title: "Deck", lead: { name: "Priya" } };
  fakeSupabase({ "/rest/v1/dc_lead_tasks": [200, [task]], "/rest/v1/": [200, []] });
  const answer = await send("GET", "/lead-activities", { token: await makeToken() });
  expect(answer.json()).toEqual({ tasks: [task], meetings: [], calls: [] });
});

test("the Work panel leaves out what belongs to a deleted lead", async () => {
  const calls = fakeSupabase({ "/rest/v1/": [200, []] });
  await send("GET", "/lead-activities", { token: await makeToken() });
  expect(calls).toHaveLength(3);
  for (const { path } of calls) {
    // Without !inner the row would stay, only without its lead
    expect(decodeURIComponent(path)).toContain("dc_leads!inner");
    expect(path).toContain("lead.deleted_at=is.null");
  }
});

test.each(["/lead-activities", "/lead-meetings", "/lead-follow-ups"])("%s needs a login", async (address) => {
  expect((await send("GET", address)).statusCode).toBe(401);
});
