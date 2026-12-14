import { describe, expect, test } from "bun:test";

import type { TaskActivity } from "@/features/tasks-management/types/taskDrawer";
import { describeTaskActivity } from "@/features/tasks-management/utils/taskActivityUtils";

const entry = (extra: Partial<TaskActivity>): TaskActivity => ({
  id: "a1",
  action: "updated",
  field: "status",
  old_value: "todo",
  new_value: "in_progress",
  created_at: "2026-12-14T10:00:00Z",
  actor: "Asha",
  ...extra,
});

describe("describeTaskActivity", () => {
  test("uses status labels and India due times", () => {
    expect(describeTaskActivity(entry({}))).toBe("Asha changed status from To do to In progress");
    expect(describeTaskActivity(entry({ field: "due_at", old_value: null, new_value: "2026-12-20T13:30:00Z" }))).toBe(
      "Asha changed due date to 2026-12-20 7:00 PM",
    );
  });

  test("shows notes and hides reviewer ids", () => {
    expect(describeTaskActivity(entry({ field: "reason", new_value: "client late" }))).toBe("Asha added a reason: client late");
    expect(describeTaskActivity(entry({ field: "reviewer_id", actor: null }))).toBe("Someone changed the reviewer");
  });
});
