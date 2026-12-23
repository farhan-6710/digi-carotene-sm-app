import { describe, expect, test } from "vitest";

import { READY_MADE_TASK_VIEWS } from "@/constants/tasks/taskViews";
import { fromViewQuery, toViewQuery } from "@/utils/tasks/taskViewQuery";

describe("toViewQuery", () => {
  test("keeps the filters and the page, and drops the open task", () => {
    const query = toViewQuery(new URLSearchParams("assignee=me&task=DC-12&view=board&group=status"), "all");
    expect(query).toBe("assignee=me&view=board&group=status&page=all");
  });

  test("names the group, also when it is the usual one", () => {
    expect(toViewQuery(new URLSearchParams(""), "my")).toBe("group=due&page=my");
  });
});

describe("fromViewQuery", () => {
  test("opens a view on the page it was saved on", () => {
    expect(fromViewQuery("due=overdue&group=due&page=all", "my")).toEqual({ page: "all", search: "due=overdue&group=due" });
  });

  test("an older view opens where the person is, grouped by status as it was", () => {
    expect(fromViewQuery("assignee=me", "all")).toEqual({ page: "all", search: "assignee=me&group=status" });
  });
});

describe("ready-made views", () => {
  test("only use known filters", () => {
    const known = new Set(["due", "status", "reviewer", "sort", "tab", "group"]);
    READY_MADE_TASK_VIEWS.forEach((view) => {
      [...new URLSearchParams(view.query).keys()].forEach((key) => expect(known.has(key)).toBe(true));
    });
  });
});
