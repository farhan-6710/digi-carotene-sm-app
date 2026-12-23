import { expect, test } from "vitest";

import { AD_PLATFORM_ORDER, ORGANIC_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";

test("labels come from the config", () => {
  expect(PLATFORM_LABEL.instagram).toBe("Instagram");
  expect(PLATFORM_LABEL.google_ads).toContain("Google");
  expect([...ORGANIC_PLATFORM_ORDER, ...AD_PLATFORM_ORDER].every((platform) => PLATFORM_LABEL[platform])).toBe(true);
});
