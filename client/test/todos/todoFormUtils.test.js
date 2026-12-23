import { describe, expect, test } from "vitest";

import { toTodoData, toTodoForm } from "@/utils/todos/todoFormUtils";

const TODO = { title: "Call Bloom", description: "About May", eta_date: "2026-05-04", eta_time: "10:30 AM", status: "in_progress" };

describe("the to-do form", () => {
  test("starts empty and pending for a new to-do", () => {
    expect(toTodoForm(null)).toEqual({ title: "", description: "", eta: null, status: "pending" });
  });

  test("a saved to-do that is not edited is sent back with the same values", () => {
    expect(toTodoData(toTodoForm(TODO))).toEqual(TODO);
  });

  test("can't be saved without a title, a date or a listed time", () => {
    const form = toTodoForm(TODO);
    expect(toTodoData({ ...form, title: "  " })).toBeNull();
    expect(toTodoData({ ...form, eta: null })).toBeNull();
    expect(toTodoData({ ...form, eta: { ...form.eta, time: "3 o'clock" } })).toBeNull();
  });
});
