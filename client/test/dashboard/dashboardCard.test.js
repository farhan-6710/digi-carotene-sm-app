import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { DashboardCard } from "@/components/dashboard/DashboardCard";

const LOADED = { name: "posts", query: {} };
const LOADING = { name: "tasks", query: { isLoading: true } };
const FAILED = { name: "tasks", query: { isError: true } };

const card = (parts, rows = []) =>
  renderToStaticMarkup(
    createElement(DashboardCard, {
      title: "Today", icon: "svg", parts, rows, empty: "Nothing today.", emptyPicture: "no-files",
      renderRow: (row) => createElement("li", { key: row.id }, row.name),
    }),
  );

test("says that it is empty only when every part has loaded", () => {
  expect(card([LOADED])).toContain("Nothing today.");
  expect(card([LOADED, LOADING])).not.toContain("Nothing today.");
  expect(card([LOADED, FAILED])).not.toContain("Nothing today.");
});

test("shows the rows that did load next to the error", () => {
  const html = card([LOADED, FAILED], [{ id: "1", name: "Post the reel" }]);
  expect(html).toContain("Could not load: tasks.");
  expect(html).toContain("Post the reel");
});
