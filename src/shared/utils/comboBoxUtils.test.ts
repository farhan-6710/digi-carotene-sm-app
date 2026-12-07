import { describe, expect, test } from "bun:test";

import { filterComboBoxOptions } from "@/shared/utils/comboBoxUtils";
import { groupOptionRows } from "@/shared/utils/optionRows";

const options = [
  { value: "a", label: "Alpha", group: "Meta" },
  { value: "b", label: "Beta", group: "Meta" },
  { value: "c", label: "Gamma", group: "Google" },
];

describe("filterComboBoxOptions", () => {
  test("returns all options in value mode when search is empty", () => {
    expect(filterComboBoxOptions(options, "  ", "value")).toEqual(options);
  });

  test("matches label or group, case-insensitive", () => {
    expect(filterComboBoxOptions(options, "google", "value").map((o) => o.value)).toEqual(["c"]);
    expect(filterComboBoxOptions(options, "BET", "text").map((o) => o.value)).toEqual(["b"]);
  });
});

describe("groupOptionRows", () => {
  test("adds one heading each time the group changes", () => {
    const rows = groupOptionRows(options);
    expect(rows.map((row) => row.type)).toEqual(["group", "option", "option", "group", "option"]);
  });
});
