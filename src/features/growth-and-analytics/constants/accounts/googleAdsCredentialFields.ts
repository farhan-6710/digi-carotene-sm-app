import type { GoogleAdsCredentialField } from "@/features/growth-and-analytics/types/accountComponents";

/** Google Ads API secrets in the ad account dialog, in display order. */
export const googleAdsCredentialFields: GoogleAdsCredentialField[] = [
  {
    field: "developerToken",
    label: "Developer token",
    editPlaceholder: "Paste to refresh Google Ads API access",
    newPlaceholder: "From Google Ads API Center",
  },
  {
    field: "oauthClientId",
    label: "OAuth client ID",
    editPlaceholder: "Paste to refresh OAuth client ID",
    newPlaceholder: "From Google Cloud Console",
  },
  {
    field: "oauthClientSecret",
    label: "OAuth client secret",
    editPlaceholder: "Paste to refresh OAuth client secret",
    newPlaceholder: "From Google Cloud Console",
  },
  {
    field: "oauthRefreshToken",
    label: "OAuth refresh token",
    editPlaceholder: "Paste to refresh OAuth refresh token",
    newPlaceholder: "Authorized with adwords scope",
  },
];
