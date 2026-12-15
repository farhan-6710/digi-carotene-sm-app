import { describe, expect, test } from "bun:test";

import { toDuplicateSubtaskInput, toDuplicateTaskInput } from "@/features/tasks-management/utils/taskDuplicateUtils";
import { makeSubtask, makeTask } from "@/test/taskFixtures";

describe("toDuplicateTaskInput", () => {
  test("copies the task with its people and due time", () => {
    const task = makeTask({
      title: "Menu design",
      assignees: [{ team_member_id: "tm-1", client_id: null, team_member: null, client: null }],
      followers: [{ id: "tm-2", member_name: "Asha" }],
      client_visible: true,
    });

    expect(toDuplicateTaskInput(task)).toMatchObject({
      title: "Copy of Menu design",
      assigneeTeamMemberIds: ["tm-1"],
      followerIds: ["tm-2"],
      etaDate: task.eta_date,
      clientVisible: true,
    });
  });
});

describe("toDuplicateSubtaskInput", () => {
  test("copies a subtask under the new task, with its teammates", () => {
    const subtask = makeSubtask({
      title: "Shoot photos",
      assignees: [{ team_member_id: "tm-1", client_id: null, team_member: null, client: null }],
    });

    expect(toDuplicateSubtaskInput(subtask, "new-1", "me-1")).toMatchObject({
      parentTaskId: "new-1",
      title: "Shoot photos",
      assigneeTeamMemberIds: ["tm-1"],
      etaDate: subtask.eta_date,
    });
  });

  test("falls back to the person duplicating when no teammate is on it", () => {
    const subtask = makeSubtask({ assignees: [{ team_member_id: null, client_id: "c-1", team_member: null, client: null }] });
    expect(toDuplicateSubtaskInput(subtask, "new-1", "me-1").assigneeTeamMemberIds).toEqual(["me-1"]);
  });
});
