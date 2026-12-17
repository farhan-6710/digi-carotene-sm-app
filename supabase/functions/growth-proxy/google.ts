/** Google Ads search calls for the growth proxy. Secrets stay here. */
const GOOGLE_ADS_BASE = "https://googleads.googleapis.com/v25";
const GOOGLE_OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_ID = /^\d{6,12}$/;

export type GoogleRequest = { customerId: string; managerId: string; query: string; pageToken?: string };
type Json = Record<string, unknown>;

/** The customer id a search is about, or null when the request is malformed. */
export function googleTargetId(request: Partial<GoogleRequest>): string | null {
  const isValid =
    typeof request.customerId === "string" &&
    GOOGLE_ID.test(request.customerId) &&
    typeof request.managerId === "string" &&
    GOOGLE_ID.test(request.managerId) &&
    typeof request.query === "string";
  return isValid ? (request.customerId as string) : null;
}

function secret(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

/** Exchanges the shared refresh token for a short-lived access token. */
async function accessToken(): Promise<{ token?: string; error?: string }> {
  const response = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: secret("GOOGLE_OAUTH_CLIENT_ID"),
      client_secret: secret("GOOGLE_OAUTH_CLIENT_SECRET"),
      refresh_token: secret("GOOGLE_OAUTH_REFRESH_TOKEN"),
      grant_type: "refresh_token",
    }),
  });
  const json = (await response.json()) as { access_token?: string; error?: string; error_description?: string };
  if (json.access_token) return { token: json.access_token };
  return { error: json.error_description || json.error || "Google sign-in failed. Check the OAuth secrets." };
}

export async function callGoogle(request: GoogleRequest): Promise<Json> {
  const oauth = await accessToken();
  if (!oauth.token) return { error: { message: oauth.error } };

  const url = `${GOOGLE_ADS_BASE}/customers/${request.customerId}/googleAds:search`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${oauth.token}`,
      "developer-token": secret("GOOGLE_ADS_DEVELOPER_TOKEN"),
      "login-customer-id": request.managerId,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: request.query, ...(request.pageToken ? { pageToken: request.pageToken } : {}) }),
  });
  const json = (await response.json()) as Json & { error?: { message?: string }; message?: string };
  if (response.ok) return json;
  return { error: { message: json.error?.message || json.message || `Google Ads API error (${response.status}).` } };
}
