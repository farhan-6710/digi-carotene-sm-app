import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { SubtaskFormSheet } from "@/components/tasks/form/SubtaskFormSheet";
import { AuthContext } from "@/providers/authContext";
import { makeSubtask, makeTask } from "./taskFixtures";

// A sheet is drawn in a portal, which a server render leaves out, so only its texts are shown here
vi.mock("@/components/shared/FormSheet", () => ({
  FormSheet: ({ title, saveLabel, children }) => createElement("div", null, `${title}|${saveLabel}`, children),
}));

const formHtml = (subtask) =>
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      createElement(
        AuthContext.Provider,
        { value: { teamMemberId: "m1" } },
        createElement(SubtaskFormSheet, { subtask, parentTask: makeTask() }),
      ),
    ),
  );

test("the form says whether it adds or edits a subtask, and asks for a due date", () => {
  expect(formHtml(makeSubtask())).toContain("Edit subtask|Save");
  expect(formHtml(null)).toContain("Add subtask|Add subtask");
  expect(formHtml(null)).toContain("Due date *");
});
