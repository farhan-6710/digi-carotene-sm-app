import { expect, test } from "vitest";

import { getPhoneTableStyles } from "@/utils/shared/phoneTableStyles";

const styles = getPhoneTableStyles("t1", [{ id: "bulk", label: "Select" }, { label: "Client" }, { label: "Status" }, { label: "Actions" }]);

test("on a phone every column shows its name, except the check box, the name of the row and the buttons", () => {
  expect(styles).toContain('content: "Status"');
  expect(styles).not.toContain('content: "Select"');
  expect(styles).not.toContain('content: "Client"');
  expect(styles).not.toContain('content: "Actions"');
});

test("the first line starts with the check box and the name", () => {
  expect(styles).toContain(':nth-child(1) { order: -3;');
  expect(styles).toContain(':nth-child(2) { order: -2;');
});
