import { describe, expect, test } from "bun:test";

import type { ActionTask } from "@/features/tasks-management/types/transitions";
import type { TaskStatus } from "@/features/tasks-management/types/types";
import { availableTaskActions } from "@/features/tasks-management/utils/taskTransitions";

const task = (status: TaskStatus, reviewerId: string | null = null): ActionTask => ({
  id: "t1",
  title: "Task",
  status,
  reviewer_id: reviewerId,
  created_by_team_member_id: "raiser",
  assignees: [{ team_member_id: "worker", client_id: null, team_member: null, client: null }],
});

const ids = (status: TaskStatus, teamMemberId: string | null, reviewerId: string | null = null, isManager = false) =>
  availableTaskActions(task(status, reviewerId), { teamMemberId, isManager }).map((action) => action.id);

describe("availableTaskActions", () => {
  test("lets an assignee start, complete, wait or block a new task", () => {
    expect(ids("todo", "worker")).toEqual(["start", "complete", "wait_on_client", "block"]);
  });

  test("hides complete from an assignee when the task has a reviewer", () => {
    expect(ids("in_progress", "worker", "boss")).toEqual(["send_for_review", "wait_on_client", "block"]);
  });

  test("gives review actions to the reviewer only", () => {
    expect(ids("in_review", "boss", "boss")).toEqual(["approve", "request_changes"]);
    expect(ids("in_review", "worker", "boss")).toEqual(["block"]);
  });

  test("gives reopen and cancel to the raiser", () => {
    expect(ids("done", "raiser")).toEqual(["reopen"]);
    expect(ids("blocked", "raiser")).toEqual(["cancel"]);
  });

  test("gives managers every action for the status", () => {
    expect(ids("in_review", "lead", "boss", true)).toEqual(["approve", "request_changes", "block", "cancel"]);
  });

  test("offers nothing to outsiders, signed-out viewers or cancelled tasks", () => {
    expect(ids("todo", "stranger")).toEqual([]);
    expect(ids("todo", null)).toEqual([]);
    expect(ids("cancelled", "lead", null, true)).toEqual([]);
  });
});
