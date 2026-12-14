import { describe, expect, test } from "bun:test";

import { DEFAULT_POST_TIME } from "@/features/posts-management/constants/postSchedule";
import {
  canSaveSubtaskDialog,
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
  test("requires title, description, assignees and ETA ", () => {
    expect(canSaveSubtaskDialog(emptySubtaskFormValues())).toBe(false);
    expect(canSaveSubtaskDialog(filled)).toBe(true);
  });

  test("rejects a full form missing only ETA time", () => {
    expect(
      canSaveSubtaskDialog({ ...filled, eta: { ...filled.eta!, time: "" } }),
    ).toBe(false);
  });
});

describe("subtaskDialogTitle", () => {
  test("uses edit and add labels", () => {
    expect(subtaskDialogTitle(true)).toBe("Edit Subtask");
    expect(subtaskDialogTitle(false)).toBe("Add Subtask");
  });
});
