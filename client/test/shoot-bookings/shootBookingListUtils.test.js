import { describe, expect, test } from "vitest";

import { getShootStatus, groupShootBookings } from "@/utils/shoot-bookings/shootBookingListUtils";

const NOW = new Date(2026, 2, 10, 9, 10);
const shoot = (id, shoot_date, start_time, status = "booked") => ({ id, shoot_date, start_time, status });
const ids = (bookings) => bookings.map((booking) => booking.id);

const OVER = shoot("over", "2026-03-10", "09:00");
const LATER_TODAY = shoot("later today", "2026-03-10", "10:00");

describe("groupShootBookings", () => {
  test("a booked shoot moves from coming up to to complete once it has started", () => {
    const groups = groupShootBookings([OVER, LATER_TODAY], NOW);
    expect(ids(groups.booked)).toEqual(["later today"]);
    expect(ids(groups["to-complete"])).toEqual(["over"]);
  });

  test("the soonest shoot comes first, finished ones the newest first", () => {
    const groups = groupShootBookings(
      [
        shoot("next year", "2099-01-02", "08:00"),
        shoot("sooner", "2099-01-01", "08:00"),
        shoot("old", "2026-01-01", "08:00", "completed"),
        shoot("newer", "2026-02-01", "08:00", "completed"),
        shoot("called off", "2099-02-01", "08:00", "cancelled"),
      ],
      NOW,
    );
    expect(ids(groups.booked)).toEqual(["sooner", "next year"]);
    expect(ids(groups.completed)).toEqual(["newer", "old"]);
    expect(ids(groups.cancelled)).toEqual(["called off"]);
  });
});

describe("getShootStatus", () => {
  test("a past shoot is orange only for those who can mark it as completed", () => {
    expect(getShootStatus(OVER, true, NOW)).toEqual({ label: "To complete", needsYou: true });
    expect(getShootStatus(OVER, false, NOW)).toEqual({ label: "Booked", isOn: true });
  });

  test("a shoot that is still ahead waits for nobody", () => {
    expect(getShootStatus(LATER_TODAY, true, NOW)).toEqual({ label: "Booked", isOn: true });
  });
});
