import { expect, test } from "vitest";

import { LEAD_STAGES } from "@/constants/crm/leadStages";
import { LEAD_STEPS } from "@/constants/crm/leadSteps";
import { statusOptions } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";

test.each([
  ["post", statusOptions, POST_STEPS],
  ["task", TASK_STATUSES, TASK_STEPS],
  ["lead", LEAD_STAGES, LEAD_STEPS],
])("every status of a %s has its blocks, and only the last one fills them all", (_, statuses, stepsByStatus) => {
  expect(Object.keys(stepsByStatus)).toEqual(statuses);
  const full = statuses.filter((status) => stepsByStatus[status].steps && stepsByStatus[status].done === stepsByStatus[status].steps);
  expect(full).toHaveLength(1);
});

test("a post, a task or a lead never goes back a block on its normal way", () => {
  const blocks = (steps, statuses) => statuses.map((status) => steps[status].done);
  expect(blocks(POST_STEPS, ["editing", "sent_for_approval", "approved", "scheduled", "posted"])).toEqual([1, 1, 2, 3, 4]);
  expect(blocks(TASK_STEPS, ["todo", "in_progress", "in_review", "done"])).toEqual([1, 2, 2, 4]);
  expect(blocks(LEAD_STEPS, ["new", "contacted", "qualified", "meeting", "proposal_sent", "won"])).toEqual([1, 2, 3, 3, 4, 5]);
});
