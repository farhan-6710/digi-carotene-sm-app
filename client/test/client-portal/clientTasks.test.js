import { describe, expect, test } from "vitest";

import {
  CLIENT_TASK_STEP_NAMES,
  getClientNextStepText,
  getClientTaskStatus,
  groupClientTasks,
  isWaitingForClient,
} from "@/utils/client-portal/clientTasks";

const task = (status) => ({ id: status, status });

describe("a task of a client", () => {
  test("waits for them only when the team asked them something", () => {
    const statuses = ["todo", "in_progress", "in_review", "waiting_on_client", "blocked", "done", "cancelled"];
    expect(statuses.filter((status) => isWaitingForClient(task(status)))).toEqual(["waiting_on_client"]);
  });

  test("says Waiting for you, and is orange only then", () => {
    expect(getClientTaskStatus(task("waiting_on_client"))).toMatchObject({ label: "Waiting for you", needsYou: true });
    expect(getClientTaskStatus(task("in_review"))).toMatchObject({ label: "Team check", needsYou: false });
  });

  test("stands first in the open list when it waits, and the finished ones have their own list", () => {
    const groups = groupClientTasks([task("todo"), task("done"), task("waiting_on_client"), task("cancelled")]);
    expect(groups.open.map(({ id }) => id)).toEqual(["waiting_on_client", "todo"]);
    expect(groups.closed.map(({ id }) => id)).toEqual(["done", "cancelled"]);
  });

  test("shows its steps in the words for a client", () => {
    expect(CLIENT_TASK_STEP_NAMES).toEqual(["Not started", "In progress", "Team check", "Done"]);
  });

  test("says what the team asks or why it is on hold, when they wrote it", () => {
    expect(getClientNextStepText({ status: "waiting_on_client", waiting_note: "Send the logo" })).toBe("Send the logo");
    expect(getClientNextStepText({ status: "waiting_on_client", waiting_note: null })).toBe("The team needs an answer from you.");
    expect(getClientNextStepText({ status: "blocked", blocked_reason: "No camera" })).toBe("On hold: No camera");
    expect(getClientNextStepText({ status: "in_progress", waiting_note: "Old question" })).toMatch(/^Nothing for you to do/);
  });
});
