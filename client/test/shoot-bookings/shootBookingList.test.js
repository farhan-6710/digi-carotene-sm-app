import { describe, expect, test } from "vitest";

import { getShootStatus, sortShootBookings } from "@/utils/shoot-bookings/shootBookingList";

const NOW = new Date(2026, 2, 10, 9, 10);
const shoot = (id, shoot_date, start_time, status = "booked") => ({ id, shoot_date, start_time, status });

const OVER = shoot("over", "2026-03-10", "09:00");
const LATER_TODAY = shoot("later today", "2026-03-10", "10:00");

describe("the shoots of a client", () => {
  test("upcoming ones come first, the soonest on top, then the others with the newest on top", () => {
    const shoots = [
      shoot("next year", "2099-01-02", "08:00"),
      shoot("sooner", "2099-01-01", "08:00"),
      shoot("old", "2026-01-01", "08:00", "completed"),
      shoot("newer", "2026-02-01", "08:00", "completed"),
    ];
    expect(sortShootBookings(shoots).map((booking) => booking.id)).toEqual(["sooner", "next year", "newer", "old"]);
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
