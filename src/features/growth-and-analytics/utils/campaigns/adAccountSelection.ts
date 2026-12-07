import { GROWTH_AD_ACCOUNT_BY_PLATFORM_STORAGE_KEY } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";

export type AdAccountIdByPlatform = Partial<Record<AdAccountKind, string>>;

export function readAdAccountIdByPlatform(): AdAccountIdByPlatform {
  try {
    const raw = sessionStorage.getItem(
      GROWTH_AD_ACCOUNT_BY_PLATFORM_STORAGE_KEY,
    );
    if (!raw) return {};
    return JSON.parse(raw) as AdAccountIdByPlatform;
  } catch {
    return {};
  }
}

export function writeAdAccountIdForPlatform(
  platform: AdAccountKind,
  accountId: string,
): void {
  try {
    const next = {
      ...readAdAccountIdByPlatform(),
      [platform]: accountId,
    };
    sessionStorage.setItem(
      GROWTH_AD_ACCOUNT_BY_PLATFORM_STORAGE_KEY,
      JSON.stringify(next),
    );
  } catch {
    // ignore
  }
}
