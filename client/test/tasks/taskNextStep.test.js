import { describe, expect, test } from "vitest";

import { getNextStepText } from "@/utils/tasks/taskNextStep";

const task = (status, extra) => ({
  status,
  reviewer_id: "boss",
  assignees: [{ team_member_id: "worker", client_id: null, team_member: { member_name: "Asha" }, client: null }],
  blocked_by: [],
  ...extra,
});
const textFor = (teamMemberId, status, extra) =>
  getNextStepText(task(status, extra), { teamMemberId, reviewerName: "Ravi" });

describe("getNextStepText", () => {
  test("speaks to the person who does the task, and names them for everyone else", () => {
    expect(textFor("worker", "todo")).toBe("Start when you are ready.");
    expect(textFor("other", "todo")).toBe("Not started yet. It is with Asha.");
    expect(textFor("other", "in_progress")).toBe("In progress with Asha.");
  });

  test("asks the reviewer to decide, and names the reviewer for everyone else", () => {
    expect(textFor("boss", "in_review")).toContain("approve it or ask for changes");
    expect(textFor("worker", "in_review")).toBe("Ravi looks at the work now.");
  });

  test("names only the blockers that are still open", () => {
    const blocked_by = [{ key: "DC-3", status: "todo" }, { key: "DC-9", status: "done" }];
    expect(textFor("worker", "todo", { blocked_by })).toBe("Finish DC-3 first. This task waits for it.");
  });

  test("says why a task is blocked or waits for the client", () => {
    expect(textFor("worker", "blocked", { blocked_reason: "no footage" })).toBe("Blocked: no footage");
    expect(textFor("worker", "waiting_on_client", { waiting_note: "the logo" })).toBe("Waiting on the client: the logo");
  });

  test("asks for a person when nobody does the task", () => {
    expect(textFor("boss", "todo", { assignees: [] })).toBe("Choose who does it.");
  });
});
