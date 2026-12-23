import { getKey, providerError } from "../lib/providerError";

const SEARCH_ADDRESS = "https://googleads.googleapis.com/v25/customers";
const SIGN_IN_ADDRESS = "https://oauth2.googleapis.com/token";
const TIMEOUT_MS = 60_000;

const getGoogleKey = (name) => getKey("Google Ads", name);

// Sends one request to Google. Gives { ok, status, answer }
async function callGoogle(address, options, signal) {
  try {
    const limits = [signal, AbortSignal.timeout(TIMEOUT_MS)].filter(Boolean);
    const response = await fetch(address, { method: "POST", ...options, signal: AbortSignal.any(limits) });
    return { ok: response.ok, status: response.status, answer: await response.json() };
  } catch (error) {
    signal?.throwIfAborted();
    console.error(`Google did not answer: ${error.name}`);
    throw providerError("Could not reach Google. Try again in a moment.");
  }
}

// Signs in to Google with the agency's keys. The answer works for an hour
export async function signInToGoogle(signal) {
  const body = new URLSearchParams({
    client_id: getGoogleKey("GOOGLE_OAUTH_CLIENT_ID"),
    client_secret: getGoogleKey("GOOGLE_OAUTH_CLIENT_SECRET"),
    refresh_token: getGoogleKey("GOOGLE_OAUTH_REFRESH_TOKEN"),
    grant_type: "refresh_token",
  });
  const { answer } = await callGoogle(SIGN_IN_ADDRESS, { body }, signal);
  if (answer.access_token) return answer.access_token;

  console.error(`Google sign-in failed: ${answer.error}`);
  throw providerError(answer.error_description || answer.error || "Google sign-in failed. Check the OAuth secrets.");
}

// Runs a Google Ads query and follows its pages until the end. The ids are checked in accountIds
export async function searchGoogle({ token, customerId, managerId, signal }, query) {
  const headers = {
    Authorization: `Bearer ${token}`,
    "developer-token": getGoogleKey("GOOGLE_ADS_DEVELOPER_TOKEN"),
    "login-customer-id": managerId,
    "Content-Type": "application/json",
  };
  const rows = [];
  let pageToken;
  do {
    const body = JSON.stringify({ query, pageToken });
    const { ok, status, answer } = await callGoogle(
      `${SEARCH_ADDRESS}/${customerId}/googleAds:search`,
      { headers, body },
      signal,
    );
    if (!ok) {
      const message = answer.error?.message || answer.message || `Google Ads API error (${status}).`;
      console.error(`Google Ads error ${status}: ${message}`);
      throw providerError(message);
    }
    rows.push(...(answer.results ?? []));
    pageToken = answer.nextPageToken;
  } while (pageToken);
  return rows;
}
