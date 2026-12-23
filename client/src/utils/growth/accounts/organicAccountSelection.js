import { GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY } from "@/constants/growth/shared/growthUrlParams";

function readStoredOrganicAccountId() {
  try {
    return sessionStorage.getItem(GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeStoredOrganicAccountId(id) {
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

// The account to show after the person chose another platform: the one of the same client, else the first one there
export function findAccountOnPlatform(accounts, activeAccount, platform) {
  const onPlatform = accounts.filter((account) => account.platform === platform);
  const { client_id } = activeAccount;
  return onPlatform.find((account) => client_id && account.client_id === client_id) ?? onPlatform[0];
}

// URL param first, then the id kept in session storage, then the first account
export function resolveOrganicAccount(accounts, accountParam) {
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
