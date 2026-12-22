import { describe, expect, test } from "vitest";

import { DEFAULT_POST_TIME } from "@/constants/posts/postSchedule";
import { toTaskData } from "@/utils/tasks/taskFormData";
import { emptyTaskFormValues } from "@/utils/tasks/taskFormUtils";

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

describe("toTaskData", () => {
  test("a filled form becomes the values of the tasks API", () => {
    const result = toTaskData(baseValues());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toMatchObject({
      sm_project_id: "proj-1",
      dev_project_id: null,
      other_project_id: null,
      title: "Ship it",
      assignee_ids: ["tm-1"],
      client_assignee_ids: [],
      due_at: "2026-03-15T04:30:00.000Z",
      due_has_time: true,
    });
  });

  test("errors when ETA is missing", () => {
    const result = toTaskData({ ...baseValues(), eta: null });
    expect(result).toEqual({
      ok: false,
      error: "ETA requires both date and time.",
    });
  });

  test("errors when there are no assignees", () => {
    const result = toTaskData({
      ...baseValues(),
      assigneeKeys: [],
    });
    expect(result).toEqual({
      ok: false,
      error: "Assign to at least one teammate.",
    });
  });

  test("errors when project is missing", () => {
    const result = toTaskData({
      ...baseValues(),
      projectKey: "",
    });
    expect(result).toEqual({ ok: false, error: "Select a project." });
  });

  test("drops followers who are assignees, and client keys", () => {
    const result = toTaskData({
      ...baseValues(),
      assigneeKeys: ["team:tm-1", "client:c-1"],
      followerKeys: ["team:tm-1", "team:tm-2", "client:c-1"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.follower_ids).toEqual(["tm-2"]);
  });
});
