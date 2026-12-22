import { expect, test } from "vitest";

import { mapTaskMessageRow } from "@/utils/tasks/taskMessageDb";

const asha = { id: "t1", member_name: "Asha" };

test("the author of a comment is the object, the first array item, or null", () => {
  const authorOf = (author) => mapTaskMessageRow({ author }).author;
  expect(authorOf(asha)).toBe(asha);
  expect(authorOf([asha])).toBe(asha);
  expect(authorOf([])).toBeNull();
  expect(authorOf(null)).toBeNull();
});
