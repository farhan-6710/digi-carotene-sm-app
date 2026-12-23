import { expect, test } from "vitest";

import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

test("a time never breaks before AM or PM, and other spaces stay", () => {
  expect(keepTimeTogether("Dec 24, 10:00 AM – 1:30 pm")).toBe("Dec 24, 10:00\u00a0AM – 1:30\u00a0pm");
  expect(keepTimeTogether("3:00 amazing")).toBe("3:00 amazing");
});
