import { expect, test } from "vitest";

import { statusOptions } from "@/constants/posts/postChoices";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";

test.each([
  ["post", statusOptions, POST_STEPS],
  ["task", TASK_STATUSES, TASK_STEPS],
])("every status of a %s has its steps, and only the last one fills them all", (_, statuses, stepsByStatus) => {
  expect(Object.keys(stepsByStatus)).toEqual(statuses);
  const full = statuses.filter((status) => stepsByStatus[status].steps && stepsByStatus[status].done === stepsByStatus[status].steps);
  expect(full).toHaveLength(1);
});

test("a post or a task never goes back a step on its normal way", () => {
  const doneSteps = (steps, statuses) => statuses.map((status) => steps[status].done);
  expect(doneSteps(POST_STEPS, ["editing", "sent_for_approval", "approved", "scheduled", "posted"])).toEqual([1, 1, 2, 3, 4]);
  expect(doneSteps(TASK_STEPS, ["todo", "in_progress", "in_review", "done"])).toEqual([1, 2, 2, 4]);
});
