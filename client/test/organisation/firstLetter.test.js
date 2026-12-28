import { expect, test } from "vitest";

import { getFirstLetter } from "@/utils/organisation/firstLetter";

test.each([
  ["bright media", "B"],
  ["  Élan", "É"],
  ["4 Pixels", "4"],
  ["@home & co", "H"],
  ["डिजिटल", "ड"],
  ["***", ""],
  ["", ""],
])("the first letter of '%s' is '%s'", (name, letter) => {
  expect(getFirstLetter(name)).toBe(letter);
});
