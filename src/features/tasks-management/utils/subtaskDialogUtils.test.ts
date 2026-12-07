import { describe, expect, test } from "bun:test";

import { DEFAULT_POST_TIME } from "@/features/posts-management/constants/postSchedule";
import {
  canSaveSubtaskDialog,
  subtaskDialogDescription,
  subtaskDialogTitle,
} from "@/features/tasks-management/utils/subtaskDialogUtils";
import { emptySubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";

const filled = {
  ...emptySubtaskFormValues(),
  title: "Write copy",
  description: "Draft the reel caption",
  assigneeKeys: ["team:tm-1"],
  eta: { year: 2026, month: 4, day: 1, time: DEFAULT_POST_TIME },
};

describe("canSaveSubtaskDialog", () => {
  test("allows save in status-only mode even when empty", () => {
    expect(canSaveSubtaskDialog(emptySubtaskFormValues(), true)).toBe(true);
  });

  test("requires title, description, assignees and ETA when editing fully", () => {
    expect(canSaveSubtaskDialog(emptySubtaskFormValues(), false)).toBe(false);
    expect(canSaveSubtaskDialog(filled, false)).toBe(true);
  });

  test("rejects a full form missing only ETA time", () => {
    expect(
      canSaveSubtaskDialog(
        { ...filled, eta: { ...filled.eta!, time: "" } },
        false,
      ),
    ).toBe(false);
  });
});

describe("subtaskDialogTitle", () => {
  test("uses status, edit and add labels", () => {
    expect(subtaskDialogTitle(true, true)).toBe("Update status");
    expect(subtaskDialogTitle(false, true)).toBe("Edit Subtask");
    expect(subtaskDialogTitle(false, false)).toBe("Add Subtask");
  });
});

describe("subtaskDialogDescription", () => {
  test("returns status-only or full copy", () => {
    expect(subtaskDialogDescription(true)).toContain("in progress");
    expect(subtaskDialogDescription(false)).toContain("Explain what is needed");
  });
});
