import { describe, expect, test } from "bun:test";

import type { TeamTodaysPostItem } from "@/features/team-dashboard/types/types";
import { withTodayPostStatus } from "@/features/team-dashboard/utils/teamTodaysPostsUtils";

const item: TeamTodaysPostItem = {
  id: "p1",
  label: "Reel",
  postStatus: "scheduled",
  toBePostedTime: "09:00",
  scheduleLabel: "",
  isOverdue: true,
};

describe("withTodayPostStatus", () => {
  test("posted clears overdue and shows the planned time", () => {
    const next = withTodayPostStatus(item, "posted", new Date("2026-12-07T12:00:00"));
    expect(next).toMatchObject({ postStatus: "posted", isOverdue: false, scheduleLabel: "To be posted at 09:00" });
  });

  test("other statuses keep overdue and do not mutate the input", () => {
    const next = withTodayPostStatus(item, "scheduled", new Date("2026-12-07T12:00:00"));
    expect(next.isOverdue).toBe(true);
    expect(item.scheduleLabel).toBe("");
  });
});
