import { describe, expect, test } from "vitest";

import { blockedTooltip, openBlockers } from "@/utils/tasks/taskDependencies";

const blocker = (key, status) => ({ key, status });

describe("task dependencies", () => {
  test("done and cancelled blockers do not count", () => {
    expect(openBlockers([])).toEqual([]);
    expect(openBlockers([blocker("DC-1", "done"), blocker("DC-2", "cancelled")])).toEqual([]);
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
