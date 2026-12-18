import { describe, expect, test } from "bun:test";

import { isPersonsTask } from "@/features/tasks-management/utils/myTasks";
import { makeTask } from "@/test/taskFixtures";

const assignee = { team_member_id: "me", client_id: null, team_member: null, client: null };

describe("isPersonsTask", () => {
  test("keeps tasks assigned to the person, in any status", () => {
    expect(isPersonsTask(makeTask({ status: "done", assignees: [assignee] }), "me")).toBe(true);
    expect(isPersonsTask(makeTask({ assignees: [assignee] }), "someone else")).toBe(false);
  });

  test("keeps review requests only while in review", () => {
    expect(isPersonsTask(makeTask({ status: "in_review", reviewer_id: "me", assignees: [] }), "me")).toBe(true);
    expect(isPersonsTask(makeTask({ status: "done", reviewer_id: "me", assignees: [] }), "me")).toBe(false);
  });
});
