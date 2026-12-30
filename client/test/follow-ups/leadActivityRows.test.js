import { describe, expect, test } from "vitest";

import { buildActivityRows } from "@/utils/follow-ups/leadActivityRows";

const task = {
  id: "t1", lead_id: "l1", title: "Send deck", priority: "high", status: "pending",
  eta_date: "2026-12-23", eta_time: "11:00 AM", lead: { name: "Priya" },
};
const call = {
  id: "c1", lead_id: "l2", title: "Call", duration_minutes: 5, status: "completed",
  start_date: "2026-12-21", start_time: "10:00 AM", lead: null,
};

describe("buildActivityRows", () => {
  test("shows the lead, the day, the time and the priority", () => {
    const [row] = buildActivityRows({ tasks: [task], meetings: [], calls: [] });
    expect(row).toMatchObject({
      id: "task-t1", leadName: "Priya", isOpen: true, date: "2026-12-23", time: "11:00 AM", hint: "High priority",
    });
  });

  test("a completed activity is done, and a lead that is not there is called Lead", () => {
    const [row] = buildActivityRows({ tasks: [], meetings: [], calls: [call] });
    expect(row).toMatchObject({ id: "call-c1", leadName: "Lead", isOpen: false, hint: "5 min" });
  });

  test("the open ones come first, by day, then what is done, the latest first", () => {
    const rows = buildActivityRows({
      tasks: [{ ...task, id: "later", eta_date: "2026-12-24" }, task],
      meetings: [],
      calls: [call, { ...call, id: "c2", start_date: "2026-12-22" }],
    });
    expect(rows.map((row) => row.id)).toEqual(["task-t1", "task-later", "call-c2", "call-c1"]);
  });
});
