import { GROWTH_AD_ACCOUNT_BY_PLATFORM_STORAGE_KEY } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";

function readAdAccountIdByPlatform() {
  try {
    const raw = sessionStorage.getItem(
      GROWTH_AD_ACCOUNT_BY_PLATFORM_STORAGE_KEY,
    );
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function writeAdAccountIdForPlatform(platform, accountId) {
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
