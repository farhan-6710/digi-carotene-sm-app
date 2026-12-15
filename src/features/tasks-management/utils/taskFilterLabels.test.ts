import { describe, expect, test } from "bun:test";

import { dueSelectLabel, selectLabel, selectValues } from "@/features/tasks-management/utils/taskFilterLabels";

const projects = [{ value: "sm:1", label: "Valence SMM" }];

describe("task filter select labels", () => {
  test("puts the all value first", () => {
    expect(selectValues("all", projects)).toEqual(["all", "sm:1"]);
  });

  test("reads labels, falling back to the raw value", () => {
    const label = selectLabel("all", "All projects", projects);
    expect([label("all"), label("sm:1"), label("x")]).toEqual(["All projects", "Valence SMM", "x"]);
  });

  test("labels due choices", () => {
    expect([dueSelectLabel("any"), dueSelectLabel("overdue")]).toEqual(["Any due date", "Overdue"]);
  });
});
