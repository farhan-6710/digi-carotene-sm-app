import { describe, expect, test } from "vitest";

import { isAbortError, percentFromStep, readLastLine, readLatestStep } from "@/utils/results/shared/syncSteps";

const line = (completed) => `${JSON.stringify({ completed, total: 5, label: `Step ${completed}` })}\n`;

describe("percentFromStep", () => {
  test("rounds, caps at 100 and treats an empty total as 0", () => {
    expect(percentFromStep({ completed: 1, total: 3, label: "" })).toBe(33);
    expect(percentFromStep({ completed: 5, total: 4, label: "" })).toBe(100);
    expect(percentFromStep({ completed: 1, total: 0, label: "" })).toBe(0);
  });
});

describe("the newest step", () => {
  test("is the last complete line", () => {
    expect(readLatestStep(line(0) + line(1))).toMatchObject({ completed: 1 });
    expect(readLatestStep(`${line(0)}\n\n${line(1).slice(0, 9)}`)).toMatchObject({ completed: 0 });
  });

  test("is nothing before the first line, and never the result", () => {
    expect(readLatestStep("")).toBeNull();
    expect(readLatestStep('{"comp')).toBeNull();
    expect(readLatestStep(`${line(5)}{"result":{"id":"1"}}\n`)).toMatchObject({ completed: 5 });
  });
});

describe("the last line", () => {
  test("is the result or the error, also after empty lines", () => {
    expect(readLastLine(`${line(1)}\n{"result":{"id":"1"}}\n`)).toEqual({ result: { id: "1" } });
    expect(readLastLine('{"error":"No"}')).toEqual({ error: "No" });
  });

  test("is null when the connection broke", () => {
    expect(readLastLine("")).toBeNull();
    expect(readLastLine(undefined)).toBeNull();
    expect(readLastLine(`${line(1)}{"res`)).toBeNull();
  });
});

describe("abort helpers", () => {
  test("an aborted signal throws an AbortError that isAbortError recognises", () => {
    const controller = new AbortController();
    expect(() => controller.signal.throwIfAborted()).not.toThrow();
    controller.abort();
    let caught = null;
    try {
      controller.signal.throwIfAborted();
    } catch (error) {
      caught = error;
    }
    expect(isAbortError(caught)).toBe(true);
    expect(isAbortError(new Error("x"))).toBe(false);
  });
});
