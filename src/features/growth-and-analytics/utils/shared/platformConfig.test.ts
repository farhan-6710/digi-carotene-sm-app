import { describe, expect, test } from "bun:test";

import {
  adAccountKindLabel,
  getOrganicDashboardMode,
  isAdAccountKindReady,
  isAdAnalyticsReady,
  isOrganicPlatformReady,
  organicPlatformLabel,
} from "@/features/growth-and-analytics/utils/shared/platformConfig";

describe("platform config helpers", () => {
  test("labels come from the config", () => {
    expect(organicPlatformLabel("instagram")).toBe("Instagram");
    expect(adAccountKindLabel("google_ads")).toContain("Google");
  });

  test("all current platforms are live", () => {
    expect(isOrganicPlatformReady("facebook")).toBe(true);
    expect(isAdAccountKindReady("meta_ads")).toBe(true);
    expect(isAdAnalyticsReady("google_ads")).toBe(true);
  });

  test("dashboard mode follows readiness and defaults when no platform", () => {
    expect(getOrganicDashboardMode("instagram")).toBe("live");
    expect(["live", "coming_soon"]).toContain(getOrganicDashboardMode(undefined));
  });
});
