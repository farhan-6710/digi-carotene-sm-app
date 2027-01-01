import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";

const OPTIONS = [
  { value: "all", label: "All posts" },
  { value: "late", label: "Late" },
];
const render = (component, props) =>
  renderToStaticMarkup(createElement(component, { label: "Status", options: OPTIONS, onChange: vi.fn(), ...props }));

test.each([
  ["the default is off", { value: "all", defaultValue: "all" }, false],
  ["another value is on", { value: "late", defaultValue: "all" }, true],
  ["an order without a default is never on", { value: "late" }, false],
])("a filter with one choice: %s", (_name, props, isOn) => {
  const html = render(FilterSelect, props);
  expect(html.includes("bg-chosen")).toBe(isOn);
  expect(html.includes('aria-label="Clear status"')).toBe(isOn);
});

test("in a toolbar the name stands inside and there is no x", () => {
  const html = render(FilterSelect, { value: "late", defaultValue: "all", hasNameInside: true });
  expect(html).toContain("Status: ");
  expect(html).not.toContain("Clear status");
});

test.each([
  ["All", []],
  ["Late", ["late"]],
  ["2 chosen", ["late", "not-loaded-yet"]],
])("a filter with several choices shows %s", (text, value) => {
  expect(render(FilterMenu, { value })).toContain(`<span class="truncate">${text}</span>`);
});
