import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { TaskQuickMenu } from "@/components/tasks/change-task/TaskQuickMenu";

const access = vi.hoisted(() => ({ canEdit: false }));
vi.mock("@/hooks/tasks/useTaskAccess", () => ({
  useTaskAccess: () => ({ teamMemberId: "asha", managesTask: () => false, canEditTask: () => access.canEdit }),
}));
// A menu is drawn in a portal, which a server render leaves out, so its items are shown here as plain text
vi.mock("@/components/ui/dropdown-menu", () => {
  const Part = ({ children }) => children;
  return {
    DropdownMenu: Part, DropdownMenuTrigger: () => null, DropdownMenuContent: Part, DropdownMenuItem: ({ children }) => ["[", children, "]"],
    DropdownMenuLabel: () => null, DropdownMenuSeparator: () => "|",
  };
});

function itemsOf({ canEdit, ...task }) {
  access.canEdit = canEdit;
  const props = { task: { id: "1", title: "Edit reel", assignees: [], ...task }, changes: { savingId: null }, onEdit: () => {} };
  return renderToStaticMarkup(createElement(TaskQuickMenu, props)).replace(/<[^>]+>/g, "");
}

const days = String.raw`(\[[^\]]+\])+\[ Another day\]`;

test.each([
  ["next steps, days and Edit", { canEdit: true, status: "todo", assignees: [{ team_member_id: "asha" }] }, String.raw`(\[[^\]]+\])+\|${days}\|\[ Edit task\]`],
  ["days and Edit", { canEdit: true, status: "todo" }, String.raw`${days}\|\[ Edit task\]`],
  ["a next step and Edit", { canEdit: true, status: "done", created_by_team_member_id: "asha" }, String.raw`\[Reopen\]\|\[ Edit task\]`],
])("one line stands between the parts of the menu: %s", (_name, task, items) => {
  expect(itemsOf(task)).toMatch(new RegExp(`^${items}$`));
});
