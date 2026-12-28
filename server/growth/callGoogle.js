import { importPKCS8, SignJWT } from "jose";

import { providerError } from "../lib/providerError";

const SEARCH_ADDRESS = "https://googleads.googleapis.com/v25/customers";
const SIGN_IN_ADDRESS = "https://oauth2.googleapis.com/token";
const ADS_SCOPE = "https://www.googleapis.com/auth/adwords";
const TIMEOUT_MS = 60_000;

const BAD_KEY = "Google does not accept the Google Ads key. Replace it in Settings → Organisation.";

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

// Writes the note that proves to Google who we are, signed with the key file of the organisation. Nothing else in the file
// is used: an agency typed it in, so an address in it (token_uri) could lead anywhere
async function signNote(keyFile) {
  try {
    const { client_email, private_key } = JSON.parse(keyFile);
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
    console.error("A Google Ads key file could not be used.");
    throw providerError(BAD_KEY);
  }
}

// Signs in to Google with the key file of an organisation. The answer works for an hour. Never keep it for the next load:
// that can be for another organisation, or come after the key was replaced
export async function signInToGoogle(keyFile, signal) {
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: await signNote(keyFile),
  });
  const { status, answer } = await callGoogle(SIGN_IN_ADDRESS, { body }, signal);
  if (answer.access_token) return answer.access_token;

  console.error(`Google sign-in failed: ${answer.error}`);
  const isBadKey = status === 400 || status === 401;
  throw providerError(isBadKey ? BAD_KEY : "Google sign-in failed. Try again in a moment.");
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
