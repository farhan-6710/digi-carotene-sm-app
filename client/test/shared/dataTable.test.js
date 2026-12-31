import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { DataTable } from "@/components/shared/DataTable";

const columns = [{ id: "bulk", label: "" }, { id: "name", label: "Name" }, { id: "city", label: "City" }];
const rows = Array.from({ length: 31 }, (_, index) => createElement("p", { key: index }, `Row ${index + 1}.`));

const show = (props) =>
  renderToStaticMarkup(createElement(DataTable, { title: "Clients", columns, emptyMessage: "No clients yet.", ...props }, rows));

test("while it loads it shows only grey rows, also when it is empty", () => {
  const html = show({ isLoading: true, isEmpty: true });
  expect(html.match(/···/g)).toHaveLength(10);
  expect(html.match(/The name of the row/g)).toHaveLength(10);
  expect(html.match(/Some text/g)).toHaveLength(10);
  expect(html).not.toContain("No clients yet.");
  expect(html).not.toContain("Row 1.");
});

test("without rows it says so", () => {
  const html = show({ isEmpty: true });
  expect(html).toContain("No clients yet.");
  expect(html).not.toContain("Row 1.");
});

test("it shows 30 rows on a page, or all of them without pages", () => {
  expect(show({}).match(/Row \d+\./g)).toHaveLength(30);
  expect(show({ paginated: false }).match(/Row \d+\./g)).toHaveLength(31);
});
