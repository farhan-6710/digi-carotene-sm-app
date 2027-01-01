import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { StepsBar } from "@/components/shared/StepsBar";

// The colour of each circle: filled, with a border and a dot, or with a grey border
const circlesOf = (props) =>
  renderToStaticMarkup(createElement(StepsBar, { names: ["To do", "In review", "Done"], ...props }))
    .match(/class="grid size-5[^"]*"/g)
    .map((circle) => circle.match(/bg-(primary|success)|border-(primary\/45|primary|warning|track)/)[0]);

test.each([
  ["the step it is on", { done: 2 }, ["bg-primary", "border-primary", "border-track"]],
  ["a step that waits for somebody", { done: 1, isWaiting: true }, ["bg-primary", "border-primary/45", "border-track"]],
  ["a step that waits for you", { done: 1, isWaiting: true, needsYou: true }, ["bg-primary", "border-warning", "border-track"]],
  ["all steps done", { done: 3, needsYou: true }, ["bg-success", "bg-success", "bg-success"]],
])("shows %s in its colour", (_name, props, colors) => {
  expect(circlesOf(props)).toEqual(colors);
});
