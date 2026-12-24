import { describe, expect, test } from "vitest";

import { getClientTaskStatus, groupClientTasks, isWaitingForClient } from "@/utils/client-portal/clientTasks";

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
});
