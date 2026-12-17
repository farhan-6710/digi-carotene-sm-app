import { describe, expect, test } from "bun:test";

import { blockedTooltip, openBlockers } from "@/features/tasks-management/utils/taskDependencies";

const blocker = (key: string, status: string, deleted_at: string | null = null) => ({ key, status: status as never, deleted_at });

describe("task dependencies", () => {
  test("done, cancelled and deleted blockers do not count", () => {
    expect(openBlockers([])).toEqual([]);
    expect(openBlockers([blocker("DC-1", "done"), blocker("DC-2", "cancelled"), blocker("DC-3", "todo", "2026-01-01")])).toEqual([]);
  });

  test("lists only open blockers in the tooltip", () => {
    const blockers = [blocker("DC-1", "done"), blocker("DC-2", "todo"), blocker("DC-3", "blocked")];
    expect(openBlockers(blockers)).toHaveLength(2);
    expect(blockedTooltip(blockers)).toBe("Blocked by DC-2, DC-3");
  });

  test("returns an empty tooltip when nothing blocks", () => {
    expect(blockedTooltip([blocker("DC-1", "done")])).toBe("");
  });
});
