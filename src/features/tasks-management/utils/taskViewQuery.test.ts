import { describe, expect, test } from "bun:test";

import { TASK_SYSTEM_VIEWS } from "@/features/tasks-management/constants/taskViews";
import { toViewQuery } from "@/features/tasks-management/utils/taskViewQuery";

describe("toViewQuery", () => {
  test("keeps filters and drops the open task", () => {
    expect(toViewQuery(new URLSearchParams("assignee=me&task=DC-12&view=board"))).toBe("assignee=me&view=board");
  });

  test("is empty for the default page", () => {
    expect(toViewQuery(new URLSearchParams("task=DC-1"))).toBe("");
  });
});

describe("system views", () => {
  test("only use known filter params", () => {
    const known = new Set(["assignee", "due", "status", "reviewer", "sort", "tab"]);
    TASK_SYSTEM_VIEWS.forEach((view) => {
      [...new URLSearchParams(view.query).keys()].forEach((key) => expect(known.has(key)).toBe(true));
    });
  });
});
