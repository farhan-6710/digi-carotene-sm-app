import { expect, test } from "vitest";

import { unreadLabel } from "@/utils/tasks/taskUnread";

test("a large number of unread comments is capped", () => {
  expect(unreadLabel(7)).toBe("7");
  expect(unreadLabel(120)).toBe("99+");
});
