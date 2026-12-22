import { GROWTH_ORGANIC_ACCOUNT_BY_PLATFORM_STORAGE_KEY } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";

function readOrganicAccountIdByPlatform() {
  try {
    const raw = sessionStorage.getItem(
      GROWTH_ORGANIC_ACCOUNT_BY_PLATFORM_STORAGE_KEY,
    );
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function writeOrganicAccountIdForPlatform(platform, accountId) {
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
