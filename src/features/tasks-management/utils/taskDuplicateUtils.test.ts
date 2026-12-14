import { describe, expect, test } from "bun:test";

import { toDuplicateTaskInput } from "@/features/tasks-management/utils/taskDuplicateUtils";
import { makeTask } from "@/test/taskFixtures";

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
