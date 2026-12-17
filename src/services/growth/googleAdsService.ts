/**
 * Google Ads helpers for agency Growth. Calls go through the `growth-proxy` edge function,
 * which holds the developer token and OAuth secrets.
 */

export type GoogleAdsCustomerInfo = {
  accountName: string;
  currency: string;
  customerId: string;
};

/** The two ids every Google Ads call needs: the client's customer id and the agency MCC id. */
export type GoogleAdsApiSession = {
  customerId: string;
  managerId: string;
};

/** Strip hyphens/spaces — Google Ads IDs are 10 digits with no punctuation. */
export function normalizeGoogleCustomerId(raw: string): string {
  return raw.trim().replace(/[-\s]/g, "");
}
