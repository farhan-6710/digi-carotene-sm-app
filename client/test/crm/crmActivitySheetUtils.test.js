import { describe, expect, test } from "vitest";

import { buildCrmSheetActivities } from "@/utils/crm/crmActivitySheetUtils";

const task = {
  id: "t1", lead_id: "l1", title: "Send deck", priority: "high", status: "pending",
  eta_date: "2026-12-23", eta_time: "11:00 AM", lead: { name: "Priya" },
};
const call = {
  id: "c1", lead_id: "l2", title: "Call", duration_minutes: 5, status: "completed",
  start_date: "2026-12-21", start_time: "10:00 AM", lead: null,
};

describe("buildCrmSheetActivities", () => {
  const [taskRow, callRow] = buildCrmSheetActivities({ tasks: [task], meetings: [], calls: [call] });

  test("shows the lead, the day, the time, the priority and the status", () => {
    expect(taskRow).toMatchObject({ id: "task-t1", leadName: "Priya", isOpen: true });
    expect(taskRow.meta).toBe("December 23rd 2026 · 11:00 AM · High · Pending");
  });

  test("a completed activity is closed, and a lead that is not there is called Lead", () => {
    expect(callRow).toMatchObject({ id: "call-c1", leadName: "Lead", isOpen: false });
  });
});
