import { describe, expect, test } from "bun:test";

import { completionOverrides, parseOpenItems } from "@/features/tasks-management/utils/taskCompletionGuard";

const admin = { isAdmin: true, isAdminOrManager: true };
const manager = { isAdmin: false, isAdminOrManager: true };
const member = { isAdmin: false, isAdminOrManager: false };

describe("parseOpenItems", () => {
  test("returns null for other errors", () => {
    expect(parseOpenItems(null)).toBeNull();
    expect(parseOpenItems("something else")).toBeNull();
  });

  test("reads which kinds are open", () => {
    expect(parseOpenItems("open_items blockers")).toEqual({ blockers: true, subtasks: false });
    expect(parseOpenItems("open_items blockers subtasks")).toEqual({ blockers: true, subtasks: true });
    expect(parseOpenItems("open_items subtasks")).toEqual({ blockers: false, subtasks: true });
  });
});

describe("completionOverrides", () => {
  test("a member gets no override", () => {
    expect(completionOverrides({ blockers: true, subtasks: true }, member)).toEqual([]);
  });

  test("a manager may only complete anyway", () => {
    expect(completionOverrides({ blockers: false, subtasks: true }, manager)).toEqual(["complete_anyway"]);
  });

  test("an admin may leave open subtasks open", () => {
    expect(completionOverrides({ blockers: false, subtasks: true }, admin)).toEqual(["complete_anyway", "leave_open"]);
  });

  test("leave open is not offered while a blocker is open", () => {
    expect(completionOverrides({ blockers: true, subtasks: true }, admin)).toEqual(["complete_anyway"]);
  });
});
