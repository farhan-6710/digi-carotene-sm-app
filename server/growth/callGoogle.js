import { importPKCS8, SignJWT } from "jose";

import { getKey, providerError } from "../lib/providerError";

const SEARCH_ADDRESS = "https://googleads.googleapis.com/v25/customers";
const SIGN_IN_ADDRESS = "https://oauth2.googleapis.com/token";
const ADS_SCOPE = "https://www.googleapis.com/auth/adwords";
const TIMEOUT_MS = 60_000;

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

// Writes the note that proves to Google who we are, signed with the key file of our service account
async function signNote() {
  const keyFile = getKey("Google Ads", "GOOGLE_SERVICE_ACCOUNT_KEY");
  try {
    // The key file is saved as base64, so it fits on one line
    const { client_email, private_key } = JSON.parse(Buffer.from(keyFile, "base64").toString());
    const privateKey = await importPKCS8(private_key, "RS256");
    return await new SignJWT({ scope: ADS_SCOPE })
      .setProtectedHeader({ alg: "RS256" })
      .setIssuer(client_email)
      .setAudience(SIGN_IN_ADDRESS)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey);
  } catch {
    // The error itself is not logged: it can hold a part of the key
    console.error("GOOGLE_SERVICE_ACCOUNT_KEY could not be read.");
    throw providerError("The Google Ads key on the server is not valid. An admin needs to set GOOGLE_SERVICE_ACCOUNT_KEY again.");
  }
}

// Signs in to Google as our service account. The answer works for an hour
export async function signInToGoogle(signal) {
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: await signNote(),
  });
  const { answer } = await callGoogle(SIGN_IN_ADDRESS, { body }, signal);
  if (answer.access_token) return answer.access_token;

  console.error(`Google sign-in failed: ${answer.error}`);
  throw providerError(answer.error_description || answer.error || "Google sign-in failed. Check GOOGLE_SERVICE_ACCOUNT_KEY.");
}

// Runs a Google Ads query and follows its pages until the end. The ids are checked in accountIds
export async function searchGoogle({ token, customerId, managerId, signal }, query) {
  const headers = {
    Authorization: `Bearer ${token}`,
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
