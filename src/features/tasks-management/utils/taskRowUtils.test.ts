import { describe, expect, test } from "bun:test";

import { fallbackAssignees, mapAssigneeRows, resolveClientRef } from "@/features/tasks-management/utils/taskRowUtils";
import { pickRelation } from "@/shared/utils/pickRelation";

const acme = { id: "c1", client_name: "Acme" };

describe("pickRelation", () => {
  test("returns the object, the first array item, or null", () => {
    expect(pickRelation(acme)).toBe(acme);
    expect(pickRelation([acme])).toBe(acme);
    expect(pickRelation([])).toBeNull();
    expect(pickRelation(null)).toBeNull();
  });
});

describe("mapAssigneeRows", () => {
  test("fills missing names and drops rows with no ids", () => {
    const rows = [
      { team_member_id: "t1", client_id: null, team_members: null, clients: null },
      { team_member_id: null, client_id: null, team_members: null, clients: null },
    ];
    expect(mapAssigneeRows(rows)).toEqual([
      { team_member_id: "t1", client_id: null, team_member: { id: "t1", member_name: "—" }, client: null },
    ]);
  });
});

describe("fallbackAssignees", () => {
  test("prefers the team member, then the client, else none", () => {
    expect(fallbackAssignees("t1", null, "c1", acme)[0].team_member_id).toBe("t1");
    expect(fallbackAssignees(null, null, "c1", null)).toEqual([
      { team_member_id: null, client_id: "c1", team_member: null, client: { id: "c1", client_name: "—" } },
    ]);
    expect(fallbackAssignees(null, null, null, null)).toEqual([]);
  });
});

describe("resolveClientRef", () => {
  test("uses the embedded client, then a matching project client, then a placeholder", () => {
    expect(resolveClientRef(acme, "x", null)).toBe(acme);
    expect(resolveClientRef(null, "c1", acme)).toBe(acme);
    expect(resolveClientRef(null, "c2", acme)).toEqual({ id: "c2", client_name: "Acme" });
    expect(resolveClientRef(null, null, acme)).toBeNull();
  });
});
