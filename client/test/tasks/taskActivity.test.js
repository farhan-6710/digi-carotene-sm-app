import { describe, expect, test } from "vitest";

import { describeTaskActivity } from "@/utils/tasks/taskActivity";

const entry = (extra) => ({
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
    expect(describeTaskActivity(entry({}))).toBe("Asha changed the status from To do to In progress");
    expect(describeTaskActivity(entry({ field: "due_at", old_value: null, new_value: "2026-12-20T13:30:00Z" }))).toBe(
      "Asha changed the due date to Dec 20",
    );
  });

  test("shows notes and hides reviewer ids", () => {
    expect(describeTaskActivity(entry({ field: "reason", new_value: "client late" }))).toBe("Asha added a reason: client late");
    expect(describeTaskActivity(entry({ field: "reviewer_id", actor: null }))).toBe("Someone changed the reviewer");
  });

  test("says in words that the task was completed with open items", () => {
    for (const new_value of ["complete_anyway", "leave_open"]) {
      expect(describeTaskActivity(entry({ field: "override", old_value: null, new_value }))).toBe("Asha completed the task with open items");
    }
  });
});
