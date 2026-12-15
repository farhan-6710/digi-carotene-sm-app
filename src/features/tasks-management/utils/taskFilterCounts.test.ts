import { describe, expect, test } from "bun:test";

import { countTaskFilters } from "@/features/tasks-management/utils/taskFilterCounts";
import { EMPTY_TASK_FILTERS } from "@/features/tasks-management/utils/taskFilters";

const base = {
  searchQuery: "",
  statusFilter: "incomplete" as const,
  clientFilter: "all",
  projectFilter: "all",
  tab: "all" as const,
  advancedFilters: EMPTY_TASK_FILTERS,
};

describe("countTaskFilters", () => {
  test("counts nothing for the default view", () => {
    expect(countTaskFilters(base)).toEqual({ primary: 0, more: 0, total: 0 });
  });

  test("splits visible and hidden filters, total adds scope and search", () => {
    const counts = countTaskFilters({
      ...base,
      statusFilter: "done",
      searchQuery: "menu",
      tab: "raised_by_me",
      advancedFilters: { ...EMPTY_TASK_FILTERS, assignees: ["me"], priorities: ["high"] },
    });
    expect(counts).toEqual({ primary: 2, more: 1, total: 5 });
  });
});
