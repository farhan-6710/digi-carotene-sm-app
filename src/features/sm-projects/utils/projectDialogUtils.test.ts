import { describe, expect, test } from "bun:test";

import {
  hasRequiredProjectFields,
  trimOrNull,
  validateBaseProjectForm,
  withManager,
} from "@/features/sm-projects/utils/projectDialogUtils";

describe("hasRequiredProjectFields", () => {
  test("is true when name, client and manager are set", () => {
    expect(hasRequiredProjectFields({ projectName: " Site ", clientId: "c1", managerId: "m1" })).toBe(true);
  });

  test("is false for a blank name or a missing client or manager", () => {
    expect(hasRequiredProjectFields({ projectName: "  ", clientId: "c1", managerId: "m1" })).toBe(false);
    expect(hasRequiredProjectFields({ projectName: "Site", clientId: "", managerId: "m1" })).toBe(false);
    expect(hasRequiredProjectFields({ projectName: "Site", clientId: "c1", managerId: "" })).toBe(false);
  });
});

describe("withManager", () => {
  test("sets the manager and drops them from team members without mutating input", () => {
    const values = { managerId: "", teamMemberIds: ["a", "b"], projectName: "Site" };
    const next = withManager(values, "a");
    expect(next).toEqual({ managerId: "a", teamMemberIds: ["b"], projectName: "Site" });
    expect(values.teamMemberIds).toEqual(["a", "b"]);
  });
});

describe("validateBaseProjectForm", () => {
  test("reports the first missing field in order: name, client, manager", () => {
    expect(validateBaseProjectForm({ projectName: " ", clientId: "", managerId: "" })).toBe("Project name is required.");
    expect(validateBaseProjectForm({ projectName: "Site", clientId: "", managerId: "" })).toBe("Client is required.");
    expect(validateBaseProjectForm({ projectName: "Site", clientId: "c1", managerId: "" })).toBe("Manager is required.");
    expect(validateBaseProjectForm({ projectName: "Site", clientId: "c1", managerId: "m1" })).toBeNull();
  });
});

describe("trimOrNull", () => {
  test("trims text and turns blank text into null", () => {
    expect(trimOrNull("  repo  ")).toBe("repo");
    expect(trimOrNull("   ")).toBeNull();
  });
});
