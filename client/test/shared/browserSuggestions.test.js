import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { ComboBox } from "@/components/shared/ComboBox";
import { TableSearchInput } from "@/components/shared/TableSearchInput";

test.each([
  ["a dropdown", ComboBox, { value: "", options: [], listTitle: "Role" }],
  ["a search of a list", TableSearchInput, { value: "", placeholder: "Search" }],
])("the browser shows no suggestions of its own on %s", (_name, component, props) => {
  expect(renderToStaticMarkup(createElement(component, { ...props, onChange: () => {} }))).toMatch(/<input[^>]*autocomplete="off"/i);
});
