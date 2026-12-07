import { describe, expect, test } from "bun:test";

import {
  encodeProjectKey,
  parseProjectKey,
  projectKeyToTaskProjectIds,
} from "@/features/sm-projects/utils/projectKindUtils";

describe("projectKeyToTaskProjectIds", () => {
  test("maps sm, dev and other keys to XOR id fields", () => {
    expect(projectKeyToTaskProjectIds("sm:a")).toEqual({
      smProjectId: "a",
      devProjectId: null,
      otherProjectId: null,
    });
    expect(projectKeyToTaskProjectIds("dev:b")).toEqual({
      smProjectId: null,
      devProjectId: "b",
      otherProjectId: null,
    });
    expect(projectKeyToTaskProjectIds("other:c")).toEqual({
      smProjectId: null,
      devProjectId: null,
      otherProjectId: "c",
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
    expect(projectKeyToTaskProjectIds(key)?.smProjectId).toBe("proj-9");
  });
});
