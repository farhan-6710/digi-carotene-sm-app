import { describe, expect, test } from "vitest";

import { canDeleteTask, canEditTask, managesTask } from "@/utils/tasks/taskAccessUtils";
import { makeTask } from "./taskFixtures";

const own = { memberId: "me", updateScope: "own", deleteScope: "own" };
const all = { memberId: "me", updateScope: "all", deleteScope: "all" };
const noRole = { memberId: "me", updateScope: null, deleteScope: null };

const ofOthers = makeTask({ created_by_team_member_id: "m1" });
const raised = makeTask({ created_by_team_member_id: "me" });
const assigned = makeTask({ assignees: [{ team_member_id: "me" }] });
const managed = makeTask({ projects: { manager_id: "me" } });
const reviewed = makeTask({ reviewer_id: "me" });

describe("canEditTask", () => {
  test("own: a task they raised, do or manage", () => {
    expect([raised, assigned, managed].every((task) => canEditTask(task, own))).toBe(true);
  });

  test("own: not a task of others, and not one they only review", () => {
    expect(canEditTask(ofOthers, own)).toBe(false);
    expect(canEditTask(reviewed, own)).toBe(false);
  });

  test("all: every task", () => {
    expect(canEditTask(ofOthers, all)).toBe(true);
  });

  test("without the permission not even an own task", () => {
    expect([raised, assigned, managed].some((task) => canEditTask(task, noRole))).toBe(false);
  });
});

describe("managesTask", () => {
  test("own: only through the project", () => {
    expect(managesTask(managed, own)).toBe(true);
    expect(managesTask(raised, own)).toBe(false);
    expect(managesTask(assigned, own)).toBe(false);
  });

  test("all: every task, and without the permission none", () => {
    expect(managesTask(ofOthers, all)).toBe(true);
    expect(managesTask(managed, noRole)).toBe(false);
  });

  test("a client, who has no member id, manages no task without a project", () => {
    expect(managesTask(makeTask(), { memberId: null, updateScope: null })).toBe(false);
  });
});

describe("canDeleteTask", () => {
  test("own: a raised task only while it is To do", () => {
    expect(canDeleteTask(raised, own)).toBe(true);
    expect(canDeleteTask({ ...raised, status: "in_progress" }, own)).toBe(false);
  });

  test("own: every task of a project they manage, but not one they only do", () => {
    expect(canDeleteTask({ ...managed, status: "done" }, own)).toBe(true);
    expect(canDeleteTask(assigned, own)).toBe(false);
  });

  test("all: every task, and without the permission none", () => {
    expect(canDeleteTask({ ...ofOthers, status: "done" }, all)).toBe(true);
    expect(canDeleteTask(raised, noRole)).toBe(false);
  });
});
