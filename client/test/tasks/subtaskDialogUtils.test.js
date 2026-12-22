import { describe, expect, test } from "vitest";

import { DEFAULT_POST_TIME } from "@/constants/posts/postSchedule";
import {
  canSaveSubtaskDialog,
  subtaskDialogTitle,
} from "@/utils/tasks/subtaskDialogUtils";
import { emptySubtaskFormValues } from "@/utils/tasks/subtaskFormUtils";

const filled = {
  ...emptySubtaskFormValues(),
  title: "Write copy",
  description: "Draft the reel caption",
  assigneeKeys: ["team:tm-1"],
  eta: { year: 2026, month: 4, day: 1, time: DEFAULT_POST_TIME },
};

describe("canSaveSubtaskDialog", () => {
  test("requires title, assignees and ETA ", () => {
    expect(canSaveSubtaskDialog(emptySubtaskFormValues())).toBe(false);
    expect(canSaveSubtaskDialog(filled)).toBe(true);
  });

  test("rejects a full form missing only ETA time", () => {
    expect(
      canSaveSubtaskDialog({ ...filled, eta: { ...filled.eta, time: "" } }),
    ).toBe(false);
  });
});

describe("subtaskDialogTitle", () => {
  test("uses edit and add labels", () => {
    expect(subtaskDialogTitle(true)).toBe("Edit Subtask");
    expect(subtaskDialogTitle(false)).toBe("Add Subtask");
  });
});
