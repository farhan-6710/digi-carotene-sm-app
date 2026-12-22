import { describe, expect, test } from "vitest";

import {
  encodeProjectKey,
  parseProjectKey,
  projectKeyToTaskProjectIds,
} from "@/utils/projects/projectKindUtils";

describe("projectKeyToTaskProjectIds", () => {
  test("maps sm, dev and other keys to the three project columns", () => {
    expect(projectKeyToTaskProjectIds("sm:a")).toEqual({
      sm_project_id: "a",
      dev_project_id: null,
      other_project_id: null,
    });
    expect(projectKeyToTaskProjectIds("dev:b")).toEqual({
      sm_project_id: null,
      dev_project_id: "b",
      other_project_id: null,
    });
    expect(projectKeyToTaskProjectIds("other:c")).toEqual({
      sm_project_id: null,
      dev_project_id: null,
      other_project_id: "c",
    });
  });

  test("returns null for empty or unknown keys", () => {
    expect(projectKeyToTaskProjectIds("")).toBeNull();
    expect(projectKeyToTaskProjectIds("sm:")).toBeNull();
    expect(projectKeyToTaskProjectIds("nope:x")).toBeNull();
  });

  test("round-trips with encodeProjectKey", () => {
    const key = encodeProjectKey("sm", "proj-9");
    expect(parseProjectKey(key)).toEqual({ kind: "sm", id: "proj-9" });
    expect(projectKeyToTaskProjectIds(key)?.sm_project_id).toBe("proj-9");
  });
});
