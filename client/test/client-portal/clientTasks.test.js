import { describe, expect, test } from "vitest";

import { getClientTaskStatus, groupClientTasks, isWaitingForClient } from "@/utils/client-portal/clientTasks";

const team = { team_member_id: "m1", client_id: null };
const client = { team_member_id: null, client_id: "c1" };
const task = (status, assignees = [team]) => ({ id: status, status, assignees });

describe("a task of a client", () => {
  test("waits for them when the team asked them something, whoever does the task", () => {
    expect(isWaitingForClient(task("waiting_on_client"), "c1")).toBe(true);
    expect(isWaitingForClient(task("in_progress"), "c1")).toBe(false);
  });

  test("waits for them when they have to do it, until it is with the team or finished", () => {
    const waiting = ["todo", "in_progress", "in_review", "blocked", "done", "cancelled"].filter((status) =>
      isWaitingForClient(task(status, [client]), "c1"),
    );
    expect(waiting).toEqual(["todo", "in_progress"]);
    expect(isWaitingForClient(task("todo", [client]), "another client")).toBe(false);
  });

  test("says Waiting for you, and is orange only then", () => {
    expect(getClientTaskStatus(task("todo", [client]), "c1")).toMatchObject({ label: "Waiting for you", needsYou: true });
    expect(getClientTaskStatus(task("in_review"), "c1")).toMatchObject({ label: "Team check", needsYou: false });
  });

  test("stands first in the open list when it waits, and the finished ones have their own list", () => {
    const groups = groupClientTasks([task("todo"), task("done"), task("waiting_on_client"), task("cancelled")], "c1");
    expect(groups.open.map(({ id }) => id)).toEqual(["waiting_on_client", "todo"]);
    expect(groups.closed.map(({ id }) => id)).toEqual(["done", "cancelled"]);
  });
});
