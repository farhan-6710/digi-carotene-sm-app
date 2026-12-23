import { describe, expect, test } from "vitest";

import { toMeetingFormValues, toMeetingRequest } from "@/utils/crm/meetingFormUtils";
import { isMeetingOf, meetingDayText, meetingTimeText, meetingsOfView } from "@/utils/crm/meetingUtils";

const meeting = (id, from_date, from_time, extra = {}) =>
  ({ id, from_date, from_time, status: "pending", owner_id: "a", attendee_ids: [], lead: null, ...extra });

const MEETINGS = [
  meeting("later", "2026-12-09", "3:00 PM"),
  meeting("sooner", "2026-12-09", "10:00 AM"),
  meeting("done", "2026-12-10", "10:00 AM", { status: "completed" }),
  meeting("old", "2026-12-01", "10:00 AM"),
  meeting("older", "2026-11-30", "10:00 AM"),
];
const view = (when) => meetingsOfView(MEETINGS, when, "2026-12-08").map((item) => item.id);

describe("meetings", () => {
  test("upcoming ones are soonest first", () => {
    expect(view("upcoming")).toEqual(["sooner", "later"]);
  });

  test("a meeting of an earlier day that is not done waits for its result, the latest first", () => {
    expect(view("no_result")).toEqual(["old", "older"]);
  });

  test("a meeting that is done counts as past, also when its day is still to come", () => {
    expect(view("past")).toEqual(["done"]);
  });

  test("belongs to who leads it and to who comes along", () => {
    const item = meeting("x", "2026-12-09", "3:00 PM", { attendee_ids: ["b"] });
    expect([isMeetingOf(item, "a"), isMeetingOf(item, "b"), isMeetingOf(item, "c")]).toEqual([true, true, false]);
  });

  test("says today and tomorrow, also at the end of a month", () => {
    expect(meetingDayText("2026-12-31", "2026-12-31")).toBe("Today");
    expect(meetingDayText("2027-01-01", "2026-12-31")).toBe("Tomorrow");
    expect(meetingDayText("2027-01-02", "2026-12-31")).toBe("2 Jan 2027");
  });
});

describe("the meeting form", () => {
  test("a saved meeting comes back unchanged, also past midnight", () => {
    const saved = {
      title: "Demo", from_date: "2026-12-31", from_time: "11:30 PM", to_date: "2027-01-01", to_time: "12:30 AM",
      venue: "online", meeting_link: "https://meet.google.com/abc", owner_id: null, attendee_ids: ["b"],
    };
    expect(toMeetingRequest(toMeetingFormValues({ meeting: { id: "m", lead_id: "l", ...saved } }))).toEqual(saved);
  });

  test("the owner of the lead leads a new meeting, without one the user does", () => {
    expect(toMeetingFormValues({ lead: { id: "l", owner_id: "o" }, teamMemberId: "me" }).ownerId).toBe("o");
    expect(toMeetingFormValues({ teamMemberId: "me" })).toMatchObject({ leadId: "", ownerId: "me" });
  });
});

describe("the time of a meeting", () => {
  test("breaks only after the dash, so a time and its AM or PM stay together", () => {
    expect(meetingTimeText({ from_time: "10:00 AM", to_time: "11:30 AM" })).toBe("10:00\u00a0AM\u00a0– 11:30\u00a0AM");
  });
});
