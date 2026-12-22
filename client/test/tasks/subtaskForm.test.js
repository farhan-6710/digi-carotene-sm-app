import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { SubtaskForm } from "@/components/tasks/SubtaskForm";
import { Dialog } from "@/components/ui/dialog";
import { AuthContext } from "@/providers/authContext";
import { makeSubtask, makeTask } from "./taskFixtures";

const formHtml = (subtask) =>
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      createElement(
        AuthContext.Provider,
        { value: { teamMemberId: "m1" } },
        createElement(Dialog, { open: true }, createElement(SubtaskForm, { subtask, parentTask: makeTask() })),
      ),
    ),
  );

test("the form of a subtask uses edit and add labels", () => {
  expect(formHtml(makeSubtask())).toContain("Edit Subtask");
  expect(formHtml(null)).toContain("Add Subtask");
});
