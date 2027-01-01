import { expect, test } from "vitest";

import { cn } from "@/lib/utils";

test("a later space wins over a named one", () => {
  expect(cn("p-card", "p-0")).toBe("p-0");
  expect(cn("space-y-section", "space-y-5")).toBe("space-y-5");
  expect(cn("gap-controls", "gap-4")).toBe("gap-4");
  expect(cn("px-4", "px-card")).toBe("px-card");
});
