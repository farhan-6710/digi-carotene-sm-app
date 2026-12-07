import { describe, expect, test } from "bun:test";

import { DEFAULT_POST_TIME } from "@/features/posts-management/constants/postSchedule";
import { buildTaskSavePayload } from "@/features/tasks-management/utils/taskDialogSaveUtils";
import { emptyTaskFormValues } from "@/features/tasks-management/utils/taskFormUtils";

const validEta = {
  year: 2026,
  month: 3,
  day: 15,
  time: DEFAULT_POST_TIME,
};

function baseValues() {
  return {
    ...emptyTaskFormValues(),
    projectKey: "sm:proj-1",
    title: "Ship it",
    assigneeKeys: ["team:tm-1"],
    eta: validEta,
  };
}

describe("buildTaskSavePayload", () => {
  test("builds CreateTaskInput for a valid form", () => {
    const result = buildTaskSavePayload(baseValues());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toMatchObject({
      smProjectId: "proj-1",
      devProjectId: null,
      otherProjectId: null,
      title: "Ship it",
      assigneeTeamMemberIds: ["tm-1"],
      assigneeClientIds: [],
    });
  });

  test("errors when ETA is missing", () => {
    const result = buildTaskSavePayload({ ...baseValues(), eta: null });
    expect(result).toEqual({
      ok: false,
      error: "ETA requires both date and time.",
    });
  });

  test("errors when there are no assignees", () => {
    const result = buildTaskSavePayload({
      ...baseValues(),
      assigneeKeys: [],
    });
    expect(result).toEqual({
      ok: false,
      error: "Assign to at least one teammate or client.",
    });
  });

  test("errors when project is missing", () => {
    const result = buildTaskSavePayload({
      ...baseValues(),
      projectKey: "",
    });
    expect(result).toEqual({ ok: false, error: "Select a project." });
  });

  test("filters dependency keys that match assignees", () => {
    const result = buildTaskSavePayload({
      ...baseValues(),
      assigneeKeys: ["team:tm-1", "client:c-1"],
      dependencyKeys: ["team:tm-1", "team:tm-2", "client:c-1"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.taggedTeamMemberIds).toEqual(["tm-2"]);
    expect(result.value.dependencyClientId).toBeNull();
  });
});
