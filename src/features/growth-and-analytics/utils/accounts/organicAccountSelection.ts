import { GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";

export function readStoredOrganicAccountId(): string | null {
  try {
    return sessionStorage.getItem(GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeStoredOrganicAccountId(id: string | null): void {
  try {
    if (id) {
      sessionStorage.setItem(GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY, id);
    } else {
      sessionStorage.removeItem(GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY);
    }
  } catch {
    // Private mode / blocked storage — URL param still works on the same page.
  }
}

/** URL param first, then the id kept in session storage, then the first account. */
export function resolveOrganicAccount(
  accounts: OrganicAccount[],
  accountParam: string | null,
): OrganicAccount | undefined {
  if (accountParam) {
    const fromUrl = accounts.find((account) => account.id === accountParam);
    if (fromUrl) return fromUrl;
  }

  const storedId = readStoredOrganicAccountId();
  if (storedId) {
    const fromStorage = accounts.find((account) => account.id === storedId);
    if (fromStorage) return fromStorage;
  }

  return accounts[0];
}
