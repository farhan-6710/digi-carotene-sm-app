import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the names of the test accounts
export async function fetchTestAccounts() {
  const res = await axios({ url: API_URL.GET_TEST_ACCOUNTS.url, method: API_URL.GET_TEST_ACCOUNTS.type });
  return res.data;
}

// Sign in as a test account
export async function loginTestAccount(data) {
  const res = await axios({ url: API_URL.LOGIN_TEST_ACCOUNT.url, method: API_URL.LOGIN_TEST_ACCOUNT.type, data });
  return res.data;
}
