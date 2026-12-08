import { describe, expect, mock, test } from "bun:test";

import type { MyDayFollowUp, MyDayNewLead } from "@/features/crm/types/timelineTypes";
import { buildMyDaySections } from "@/features/crm/utils/myDayRowsUtils";

const followUp = { id: "f1", lead_id: "l1", due_at: null, lead: { id: "l1", name: "Asha", phone_e164: null } } as unknown as MyDayFollowUp;
const newLead = { id: "l2", name: "Ravi", phone_e164: "+91999", created_at: "2026-12-07", owner_id: null } as unknown as MyDayNewLead;

function build() {
  const handlers = { onLog: mock(() => {}), onLogNew: mock(() => {}), onReschedule: mock(() => {}) };
  const sections = buildMyDaySections({ overdue: [followUp], dueToday: [], newLeads: [newLead], meetings: [], ...handlers });
  return { sections, handlers };
}

describe("buildMyDaySections", () => {
  test("returns the four sections in order with their empty text", () => {
    const { sections } = build();
    expect(sections.map((section) => section.title)).toEqual(["Overdue", "Meetings today", "Due today", "New, not contacted yet"]);
    expect(sections[2]).toMatchObject({ rows: [], empty: "Nothing due today." });
  });

  test("wires each row to its own record", () => {
    const { sections, handlers } = build();
    const [overdueRow] = sections[0].rows;
    expect(overdueRow).toMatchObject({ name: "Asha", meta: "No time", overdue: true });
    overdueRow.onLog?.();
    overdueRow.onReschedule?.();
    expect(handlers.onLog).toHaveBeenCalledWith(followUp);
    expect(handlers.onReschedule).toHaveBeenCalledWith("l1");
  });

  test("new leads log a first contact and cannot be rescheduled", () => {
    const { sections, handlers } = build();
    const [row] = sections[3].rows;
    expect(row.logLabel).toBe("Log first contact");
    expect(row.onReschedule).toBeUndefined();
    row.onLog?.();
    expect(handlers.onLogNew).toHaveBeenCalledWith(newLead);
  });
});
