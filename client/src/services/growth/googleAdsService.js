/**
 * Google Ads helpers for agency Growth. Calls go through the `growth-proxy` edge function,
 * which holds the developer token and OAuth secrets.
 */

/** Strip hyphens/spaces — Google Ads IDs are 10 digits with no punctuation. */
export function normalizeGoogleCustomerId(raw) {
  return raw.trim().replace(/[-\s]/g, "");
}
