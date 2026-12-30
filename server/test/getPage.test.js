import { expect, test } from "vitest";

import { getPage } from "../lib/getPage";

test("a page past the end gives the last page, also after its only row was deleted", () => {
  expect(getPage("2", 61, 30)).toEqual({ page: 2, page_count: 3, first: 60, last: 89 });
  expect(getPage("2", 60, 30)).toEqual({ page: 1, page_count: 2, first: 30, last: 59 });
  expect(getPage("9", 0, 30)).toEqual({ page: 0, page_count: 1, first: 0, last: 29 });
});

test("what is not a page gives the first one", () => {
  for (const asked of [undefined, "", "abc", "-1", "0.5"]) expect(getPage(asked, 90, 30).page).toBe(0);
});
