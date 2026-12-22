import { normalizeGoogleCustomerId } from "@/services/growth/googleAdsService";
import { callGrowthProxy } from "@/services/growth/growthProxyService";

/** GAQL search with pageToken pagination, through the growth proxy. */
export async function searchGoogleAds(session, query) {
  const customerId = normalizeGoogleCustomerId(session.customerId);
  const managerId = normalizeGoogleCustomerId(session.managerId);

  const results = [];
  let pageToken;

  do {
    const json = (await callGrowthProxy({
      provider: "google",
      customerId,
      managerId,
      query,
      pageToken,
    }));

    if (json.error) {
      throw new Error(json.error.message || "Google Ads API error.");
    }

    for (const row of json.results ?? []) {
      results.push(row);
    }
    pageToken = json.nextPageToken || undefined;
  } while (pageToken);

  return results;
}
