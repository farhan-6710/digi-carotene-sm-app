import { searchGoogleAds } from "@/services/growth/googleAdsSearchService";
import {
  exchangeGoogleRefreshToken,
  normalizeGoogleCustomerId,
} from "@/services/growth/googleAdsService";
import type {
  GoogleAdsConnectCredentials,
  GoogleAdsCustomerInfo,
} from "@/services/growth/googleAdsService";
import { BRAND } from "@/shared/constants/brand";

type GoogleAdsSearchRow = {
  customer?: {
    id?: string;
    descriptiveName?: string;
    currencyCode?: string;
  };
  campaign?: Record<string, unknown>;
  adGroup?: Record<string, unknown>;
  ad_group?: Record<string, unknown>;
  adGroupAd?: { ad?: Record<string, unknown> };
  ad_group_ad?: { ad?: Record<string, unknown> };
  segments?: Record<string, unknown>;
  metrics?: Record<string, unknown>;
};

/**
 * Validates the agency can reach the client Google ad account via MCC
 * credentials (same pattern as Meta system-user token + act_…).
 */
export async function fetchGoogleAdsCustomerInfo(
  creds: GoogleAdsConnectCredentials,
): Promise<GoogleAdsCustomerInfo> {
  const customerId = normalizeGoogleCustomerId(creds.customerId);
  if (!/^\d{6,12}$/.test(customerId)) {
    throw new Error(
      "Google Ads Customer ID should be digits only (e.g. 1234567890).",
    );
  }

  const managerId = normalizeGoogleCustomerId(creds.managerId);
  if (!managerId) {
    throw new Error(
      `Manager ID is required when connecting via ${BRAND.name}’s MCC.`,
    );
  }

  const developerToken = creds.developerToken.trim();
  if (!developerToken) {
    throw new Error("Paste the Google Ads API developer token.");
  }

  const accessToken = await exchangeGoogleRefreshToken({
    oauthClientId: creds.oauthClientId,
    oauthClientSecret: creds.oauthClientSecret,
    oauthRefreshToken: creds.oauthRefreshToken,
  });

  const rows = await searchGoogleAds(
    {
      customerId,
      managerId,
      developerToken,
      accessToken,
    },
    "SELECT customer.id, customer.descriptive_name, customer.currency_code FROM customer LIMIT 1",
  );

  const customer = (rows[0] as GoogleAdsSearchRow | undefined)?.customer;
  if (!customer?.id) {
    throw new Error(
      `Google Ads returned no customer. Confirm the account is linked under ${BRAND.name}’s manager account.`,
    );
  }

  return {
    customerId: String(customer.id),
    accountName: customer.descriptiveName?.trim() || "",
    currency: customer.currencyCode?.trim() || "",
  };
}
