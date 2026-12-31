import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { StepsBar } from "@/components/shared/StepsBar";

const colorsOf = (props) =>
  renderToStaticMarkup(createElement(StepsBar, { names: ["To do", "In review", "Done"], ...props })).match(/bg-[\w/-]+/g);

test.each([
  ["the filled steps", { done: 1 }, ["bg-primary", "bg-track", "bg-track"]],
  ["a step that waits for somebody", { done: 1, isWaiting: true }, ["bg-primary", "bg-primary/45", "bg-track"]],
  ["a step that waits for you", { done: 1, isWaiting: true, needsYou: true }, ["bg-primary", "bg-attention", "bg-track"]],
  ["all steps done", { done: 3, needsYou: true }, ["bg-primary", "bg-primary", "bg-primary"]],
])("shows %s in its colour", (_name, props, colors) => {
  expect(colorsOf(props)).toEqual(colors);
});
