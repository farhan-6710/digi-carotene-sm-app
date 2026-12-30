import { describe, expect, test } from "vitest";

import { toMeetingFormValues, toMeetingData } from "@/utils/meetings/meetingForm";
import { meetingDayText, meetingTimeText, whenOfMeeting } from "@/utils/meetings/meetings";

describe("meetings", () => {
  test("a meeting that is done counts as past, also when its day is still to come", () => {
    const when = (from_date, status) => whenOfMeeting({ from_date, status }, "2026-12-08");
    expect(when("2026-12-10", "completed")).toBe("past");
    expect(when("2026-12-08", "pending")).toBe("upcoming");
    expect(when("2026-12-07", "pending")).toBe("no_result");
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
    expect(toMeetingData(toMeetingFormValues({ meeting: { id: "m", lead_id: "l", ...saved } }))).toEqual(saved);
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
