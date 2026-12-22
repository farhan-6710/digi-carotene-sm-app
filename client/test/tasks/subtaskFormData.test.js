import { describe, expect, test } from "vitest";

import { DEFAULT_POST_TIME } from "@/constants/posts/postSchedule";
import { toSubtaskData } from "@/utils/tasks/subtaskFormData";
import { emptySubtaskFormValues, subtaskToFormValues } from "@/utils/tasks/subtaskFormUtils";
import { makeSubtask } from "./taskFixtures";

const filled = {
  ...emptySubtaskFormValues(),
  title: "Write copy",
  description: "Draft the reel caption",
  assigneeKeys: ["team:tm-1"],
  eta: { year: 2026, month: 4, day: 1, time: DEFAULT_POST_TIME },
};

describe("toSubtaskData", () => {
  test("requires title, assignees and ETA", () => {
    expect(toSubtaskData(emptySubtaskFormValues()).ok).toBe(false);
    expect(toSubtaskData({ ...filled, title: "  " }).ok).toBe(false);
    expect(toSubtaskData({ ...filled, assigneeKeys: [] }).ok).toBe(false);
    expect(toSubtaskData(filled).ok).toBe(true);
  });

  test("rejects a full form missing only ETA time", () => {
    expect(toSubtaskData({ ...filled, eta: { ...filled.eta, time: "" } }).ok).toBe(false);
  });
});

test("editing keeps the client and the version of a subtask", () => {
  const client = { id: "c1", client_name: "Acme" };
  const assignees = [{ team_member_id: null, client_id: "c1", team_member: null, client }];
  const values = subtaskToFormValues(makeSubtask({ assignees, version: 7, eta_time: "5:00 PM" }));
  expect(values).toMatchObject({ version: 7, description: "", assigneeKeys: ["client:c1"] });
  expect(toSubtaskData(values).value).toMatchObject({ client_assignee_ids: ["c1"], assignee_ids: [] });
});
