import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";

import { FollowUpForms } from "@/components/follow-ups/FollowUpForms";
import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";

vi.mock("@/components/leads/CloseActivityDialog", () => ({ CloseActivityDialog: vi.fn(() => null) }));

beforeEach(() => vi.clearAllMocks());

// What the question "Mark as done?" is about
function getActivityToClose(opened) {
  renderToStaticMarkup(createElement(FollowUpForms, { opened, leadsById: new Map() }));
  return CloseActivityDialog.mock.calls[0][0].activity;
}

test("a meeting is closed as a meeting, with its result", () => {
  const row = { id: "m1", kind: "meeting", leadId: "l1", result: "They want a quote" };
  expect(getActivityToClose({ form: "done", row })).toEqual({
    kind: "meeting",
    id: "m1",
    label: "Meeting",
    result: "They want a quote",
  });
});

test("every other row is closed as a follow-up", () => {
  const row = { id: "f1", kind: "call", leadId: "l1" };
  expect(getActivityToClose({ form: "done", row })).toMatchObject({ kind: "follow_up", id: "f1", label: "Follow-up" });
});

test("nothing is asked while no form is open", () => {
  expect(getActivityToClose(null)).toBeNull();
});
