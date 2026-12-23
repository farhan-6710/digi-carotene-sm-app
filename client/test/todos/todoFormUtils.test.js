import { describe, expect, test } from "vitest";

import { toNewTodo, toTodoData, toTodoForm } from "@/utils/todos/todoFormUtils";

const TODO = { title: "Call Bloom", description: "About May", eta_date: "2026-05-04", eta_time: "10:30 AM" };

describe("adding a to-do in one line", () => {
  test("it is open and due today, at the end of the day", () => {
    expect(toNewTodo("Call Bloom", new Date(2026, 4, 4, 23, 50))).toEqual({
      title: "Call Bloom",
      description: "",
      eta_date: "2026-05-04",
      eta_time: "7:00 PM",
      status: "pending",
    });
  });
});

describe("the to-do form", () => {
  test("a new to-do starts with today, so only the title is missing", () => {
    const form = toTodoForm(null);
    expect(form.title).toBe("");
    expect(toTodoData(form)).toBeNull();
    expect(toTodoData({ ...form, title: "Call Bloom" })).toMatchObject({ title: "Call Bloom", eta_time: "7:00 PM" });
  });

  test("a saved to-do that is not edited is sent back with the same values, and without its status", () => {
    expect(toTodoData(toTodoForm({ ...TODO, status: "in_progress" }))).toEqual(TODO);
  });

  test("can't be saved without a title, a date or a listed time", () => {
    const form = toTodoForm(TODO);
    expect(toTodoData({ ...form, title: "  " })).toBeNull();
    expect(toTodoData({ ...form, due: null })).toBeNull();
    expect(toTodoData({ ...form, due: { ...form.due, time: "3 o'clock" } })).toBeNull();
  });
});
