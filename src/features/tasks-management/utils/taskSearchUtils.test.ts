import { describe, expect, test } from "bun:test";

import { cleanSearchTerm, isTaskKey, searchEmptyMessage, toSearchResults } from "@/features/tasks-management/utils/taskSearchUtils";

describe("cleanSearchTerm", () => {
  test("removes characters that would break the filter", () => {
    expect(cleanSearchTerm("  a,b (c)%  *d ")).toBe("a b c d");
  });
});

describe("searchEmptyMessage", () => {
  test("says what is happening", () => {
    expect(searchEmptyMessage(true, "x")).toBe("Searching…");
    expect(searchEmptyMessage(false, "x")).toBe("Nothing found.");
    expect(searchEmptyMessage(false, "")).toContain("Type");
  });
});

describe("isTaskKey", () => {
  test("recognises keys such as DC-142", () => {
    expect(isTaskKey("DC-142")).toBe(true);
    expect(isTaskKey("dc-7")).toBe(true);
    expect(isTaskKey("design")).toBe(false);
  });
});

describe("toSearchResults", () => {
  const rows = {
    tasks: [
      { id: "1", key: "DC-14", title: "Fourteen", status: "todo" },
      { id: "2", key: "DC-142", title: "Hundred", status: "done" },
    ],
    people: [{ id: "tm-1", member_name: "Asha" }],
    projects: [{ kind: "dev" as const, id: "p-1", project_name: "Site" }],
  };

  test("puts the exact key first, then people, then projects", () => {
    const results = toSearchResults(rows, "dc-142");
    expect(results.map((result) => result.label)).toEqual(["Hundred", "Fourteen", "Asha", "Site"]);
  });

  test("sends each kind to the right page", () => {
    const [task, , person, project] = toSearchResults(rows, "x");
    expect(task.to).toBe("/team-portal/tasks?task=DC-14");
    expect(person.to).toBe("/team-portal/tasks/all?assignee=tm-1");
    expect(project.to).toBe("/team-portal/tasks/all?project=dev%3Ap-1");
    expect(task.hint).toBe("DC-14 · To do");
  });
});
