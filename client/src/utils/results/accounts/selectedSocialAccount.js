import { GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY } from "@/constants/results/shared/accountUrlParams";

// The browser can block its storage. The choice in the address still works then
function readRememberedAccount() {
  try {
    return sessionStorage.getItem(GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function rememberAccount(id) {
  try {
    sessionStorage.setItem(GROWTH_ORGANIC_ACCOUNT_STORAGE_KEY, id);
  } catch {
    // Nothing is remembered then
  }
}

// The account to show after the person chose another platform: the one of the same client, else the first one there
export function findAccountOnPlatform(accounts, activeAccount, platform) {
  const onPlatform = accounts.filter((account) => account.platform === platform);
  const { client_id } = activeAccount;
  return onPlatform.find((account) => client_id && account.client_id === client_id) ?? onPlatform[0];
}

// The account in the address, else the remembered one, else the first
export function findSelectedAccount(accounts, accountParam) {
  const findById = (id) => accounts.find((account) => account.id === id);
  return findById(accountParam) ?? findById(readRememberedAccount()) ?? accounts[0];
}
