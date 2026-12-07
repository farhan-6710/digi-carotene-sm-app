import { GROWTH_ORGANIC_ACCOUNT_BY_PLATFORM_STORAGE_KEY } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import type { GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export type OrganicAccountIdByPlatform = Partial<
  Record<GrowthPlatform, string>
>;

export function readOrganicAccountIdByPlatform(): OrganicAccountIdByPlatform {
  try {
    const raw = sessionStorage.getItem(
      GROWTH_ORGANIC_ACCOUNT_BY_PLATFORM_STORAGE_KEY,
    );
    if (!raw) return {};
    return JSON.parse(raw) as OrganicAccountIdByPlatform;
  } catch {
    return {};
  }
}

export function writeOrganicAccountIdForPlatform(
  platform: GrowthPlatform,
  accountId: string,
): void {
  try {
    const next = {
      ...readOrganicAccountIdByPlatform(),
      [platform]: accountId,
    };
    sessionStorage.setItem(
      GROWTH_ORGANIC_ACCOUNT_BY_PLATFORM_STORAGE_KEY,
      JSON.stringify(next),
    );
  } catch {
    // ignore
  }
}
