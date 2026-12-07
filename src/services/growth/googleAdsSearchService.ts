import { GOOGLE_ADS_BASE, normalizeGoogleCustomerId } from "@/services/growth/googleAdsService";
import type { GoogleAdsApiSession } from "@/services/growth/googleAdsService";

/** GAQL search with pageToken pagination. */
export async function searchGoogleAds(
  session: GoogleAdsApiSession,
  query: string,
): Promise<Record<string, unknown>[]> {
  const customerId = normalizeGoogleCustomerId(session.customerId);
  const managerId = normalizeGoogleCustomerId(session.managerId);
  const url = `${GOOGLE_ADS_BASE}/customers/${encodeURIComponent(customerId)}/googleAds:search`;

  const results: Record<string, unknown>[] = [];
  let pageToken: string | undefined;

  do {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "developer-token": session.developerToken,
        "login-customer-id": managerId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        ...(pageToken ? { pageToken } : {}),
      }),
    });

    const json = (await response.json()) as {
      results?: Record<string, unknown>[];
      nextPageToken?: string;
      error?: { message?: string };
      message?: string;
    };

    if (!response.ok) {
      throw new Error(
        json.error?.message ||
          json.message ||
          `Google Ads API error (${response.status}).`,
      );
    }

    for (const row of json.results ?? []) {
      results.push(row);
    }
    pageToken = json.nextPageToken || undefined;
  } while (pageToken);

  return results;
}
