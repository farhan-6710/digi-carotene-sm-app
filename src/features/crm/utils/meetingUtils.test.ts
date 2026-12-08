import { describe, expect, test } from "bun:test";

import type { MyDayMeeting } from "@/features/crm/types/timelineTypes";
import { meetingDays } from "@/features/crm/utils/meetingUtils";

const meeting = (id: string, from_date: string, from_time: string, extra: Partial<MyDayMeeting> = {}) =>
  ({ id, from_date, from_time, status: "pending", owner_id: "a", attendee_ids: [], lead: null, ...extra }) as MyDayMeeting;

const MEETINGS = [
  meeting("later", "2026-12-09", "3:00 PM"),
  meeting("sooner", "2026-12-09", "10:00 AM"),
  meeting("done", "2026-12-10", "10:00 AM", { status: "completed" }),
  meeting("old", "2026-12-01", "10:00 AM", { owner_id: "b" }),
];

describe("meetingDays", () => {
  test("groups upcoming meetings by day, soonest first", () => {
    const days = meetingDays(MEETINGS, "upcoming", null, "2026-12-08");

    expect(days.map((day) => day.meetings.map((item) => item.id))).toEqual([["sooner", "later"]]);
  });

  test("puts completed and earlier meetings in past", () => {
    const ids = meetingDays(MEETINGS, "past", null, "2026-12-08").map((day) => day.meetings[0].id);

    expect(ids).toEqual(["done", "old"]);
  });

  test("keeps only the member's meetings", () => {
    expect(meetingDays(MEETINGS, "past", "b", "2026-12-08")).toHaveLength(1);
  });
});
