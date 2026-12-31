import { expect, test } from "vitest";

import { renderLearningChartReferences } from "@/components/results/learning/learningChartReferences";

const lineLabel = (values) =>
  renderLearningChartReferences({ windows: [], freqRange: null, benchmarkValue: 2, ...values }).at(-1)?.props.label.value;

test("the line says what it is", () => {
  expect(lineLabel({})).toBe("Benchmark");
  expect(lineLabel({ freqRange: { min: 2, max: 2 } })).toBe("Benchmark");
  expect(lineLabel({ freqRange: { min: 1, max: 3 } })).toBe("Middle");
  expect(lineLabel({ freqRange: { min: 1, max: 3 }, usingDefault: true })).toBe("Usual");
});

test("no line without a benchmark", () => {
  expect(lineLabel({ benchmarkValue: null })).toBeUndefined();
});
