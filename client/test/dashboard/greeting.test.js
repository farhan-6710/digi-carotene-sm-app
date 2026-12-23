import { expect, test } from "vitest";

import { getGreeting } from "@/utils/dashboard/greeting";

test("the greeting follows the hour, and the night is evening", () => {
  const at = (hour) => getGreeting(new Date(2026, 11, 23, hour));
  expect([4, 5, 11, 12, 16, 17, 23].map(at)).toEqual([
    "Good evening", "Good morning", "Good morning", "Good afternoon", "Good afternoon", "Good evening", "Good evening",
  ]);
});
