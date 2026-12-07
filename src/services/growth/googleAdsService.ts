/**
 * Google Ads API helpers for agency Growth (browser TypeScript).
 * Docs: https://developers.google.com/google-ads/api/rest/auth
 */

const GOOGLE_OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";

/** Pin a stable REST version; bump when Google deprecates. */
const GOOGLE_ADS_API_VERSION = "v25";

export const GOOGLE_ADS_BASE = `https://googleads.googleapis.com/${GOOGLE_ADS_API_VERSION}`;

export type GoogleAdsCustomerInfo = {
  accountName: string;
  currency: string;
  customerId: string;
};

export type GoogleAdsConnectCredentials = {
  customerId: string;
  managerId: string;
  developerToken: string;
  oauthClientId: string;
  oauthClientSecret: string;
  oauthRefreshToken: string;
};

export type GoogleAdsApiSession = {
  customerId: string;
  managerId: string;
  developerToken: string;
  accessToken: string;
};

/** Strip hyphens/spaces — Google Ads IDs are 10 digits with no punctuation. */
export function normalizeGoogleCustomerId(raw: string): string {
  return raw.trim().replace(/[-\s]/g, "");
}

export async function exchangeGoogleRefreshToken(creds: {
  oauthClientId: string;
  oauthClientSecret: string;
  oauthRefreshToken: string;
}): Promise<string> {
  const body = new URLSearchParams({
    client_id: creds.oauthClientId.trim(),
    client_secret: creds.oauthClientSecret.trim(),
    refresh_token: creds.oauthRefreshToken.trim(),
    grant_type: "refresh_token",
  });

  const response = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const json = (await response.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!response.ok || !json.access_token) {
    throw new Error(
      json.error_description ||
        json.error ||
        "Google OAuth failed — check client ID, secret, and refresh token.",
    );
  }

  return json.access_token;
}

export async function openGoogleAdsSession(creds: {
  customerId: string;
  managerId: string;
  developerToken: string;
  oauthClientId: string;
  oauthClientSecret: string;
  oauthRefreshToken: string;
}): Promise<GoogleAdsApiSession> {
  const accessToken = await exchangeGoogleRefreshToken({
    oauthClientId: creds.oauthClientId,
    oauthClientSecret: creds.oauthClientSecret,
    oauthRefreshToken: creds.oauthRefreshToken,
  });

  return {
    customerId: normalizeGoogleCustomerId(creds.customerId),
    managerId: normalizeGoogleCustomerId(creds.managerId),
    developerToken: creds.developerToken.trim() || "UNUSED",
    accessToken,
  };
}
