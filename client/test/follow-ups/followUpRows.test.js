import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { buildFollowUpRows, orderFollowUpRows } from "@/utils/follow-ups/followUps";

const lead = { name: "Asha", phone_e164: null, stage: "contacted" };
const followUp = (id, due_at) => ({ id, lead_id: `lead-${id}`, due_at, note: "Ask about budget", owner_id: "o1", lead });
const DAY = {
  overdue: [followUp("old", "2026-12-10T05:30:00Z"), followUp("morning", "2026-12-22T19:00:00Z")],
  due_today: [followUp("evening", "2026-12-23T11:30:00Z")],
  new_leads: [{ id: "n1", name: "Ravi", phone_e164: "+91999", stage: "new", owner_id: null }],
  meetings: [{ id: "m1", lead_id: "l3", title: "Demo", description: null, from_time: "3:00 PM", owner_id: "o1", lead }],
};
const ids = (rows) => rows.map((row) => row.id);

beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-23T06:00:00Z"), toFake: ["Date"] }));
afterEach(() => vi.useRealTimers());

describe("buildFollowUpRows", () => {
  test("late ones come first, then meetings, then what is due today, then new leads", () => {
    const rows = buildFollowUpRows(DAY);
    expect(ids(rows)).toEqual(["old", "morning", "m1", "evening", "n1"]);
    expect(rows.map((row) => row.kind)).toEqual(["late", "late", "meeting", "today", "new"]);
  });

  test("every late follow-up of the API counts as late, so the Dashboard shows the same number", () => {
    expect(buildFollowUpRows(DAY).filter((row) => row.kind === "late")).toHaveLength(DAY.overdue.length);
  });

  test("says how late in days of India", () => {
    // 19:00 UTC is already the 23rd in India
    expect(buildFollowUpRows(DAY).map((row) => row.hint)).toEqual(["13 days late", "Late today", "Meeting", "Follow-up", "New lead"]);
  });

  test("a follow-up without a time is not called late", () => {
    const [row] = buildFollowUpRows({ ...DAY, overdue: [], meetings: [], due_today: [followUp("x", null)], new_leads: [] });
    expect(row).toMatchObject({ when: "No time", hint: "Follow-up", isLate: false });
  });
});

test("the meetings of a day are in the order of their time", () => {
  const at = (id, from_time) => ({ ...DAY.meetings[0], id, from_time });
  const meetings = [at("late", "3:00 PM"), at("noon", "12:00 PM"), at("early", "9:30 AM")];
  expect(ids(buildFollowUpRows({ overdue: [], due_today: [], new_leads: [], meetings }))).toEqual(["early", "noon", "late"]);
});

describe("orderFollowUpRows", () => {
  const rows = buildFollowUpRows(DAY);

  test("shortest late first turns only the late ones around", () => {
    expect(ids(orderFollowUpRows(rows, "newest", new Map()))).toEqual(["morning", "old", "m1", "evening", "n1"]);
    expect(ids(rows)[0]).toBe("old");
  });

  test("highest deal value first, leads without a value last", () => {
    const leadsById = new Map([
      ["n1", { expected_value_monthly: 9000 }],
      ["lead-evening", { expected_value_monthly: 5000 }],
      ["l3", { expected_value_monthly: null }],
    ]);
    expect(ids(orderFollowUpRows(rows, "value", leadsById)).slice(0, 2)).toEqual(["n1", "evening"]);
  });
});
