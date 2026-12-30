import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { TaskQuickMenu } from "@/components/tasks/change-task/TaskQuickMenu";

const access = vi.hoisted(() => ({ canEdit: false }));
vi.mock("@/hooks/tasks/useTaskAccess", () => ({
  useTaskAccess: () => ({ teamMemberId: "asha", managesTask: () => false, canEditTask: () => access.canEdit }),
}));

function show({ canEdit, ...task }) {
  access.canEdit = canEdit;
  return renderToStaticMarkup(
    createElement(TaskQuickMenu, {
      task: { id: "1", title: "Edit reel", assignees: [], ...task },
      changes: { savingId: null },
      onEdit: () => {},
    }),
  );
}

test("nothing to do with the task shows nothing", () => {
  expect(show({ canEdit: false, status: "done" })).toBe("");
});

test.each([
  ["only Edit", { canEdit: true, status: "done" }, "Edit: Edit reel"],
  ["only one next step", { canEdit: false, status: "done", created_by_team_member_id: "asha" }, "Reopen: Edit reel"],
])("%s is a button and not a menu", (_name, task, label) => {
  const html = show(task);
  expect(html).toContain(`aria-label="${label}"`);
  expect(html).not.toContain('aria-haspopup="menu"');
});

test.each([
  ["Edit and a next step", { canEdit: true, status: "done", created_by_team_member_id: "asha" }],
  ["Edit and another day", { canEdit: true, status: "todo" }],
])("%s are in the menu", (_name, task) => {
  expect(show(task)).toContain('aria-haspopup="menu"');
});
