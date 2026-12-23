import { BRAND_NAME } from "../lib/brand";
import { providerError } from "../lib/providerError";

const GOOGLE_ID_PATTERN = /^\d{6,12}$/;

// Google shows its ids as 123-456-7890, but works with the digits only
export const cleanGoogleId = (id) => id.replace(/[-\s]/g, "");

// The id of a Meta ad account starts with act_, which people often leave out
export const cleanMetaId = (id) => (id.trim().startsWith("act_") ? id.trim() : `act_${id.trim()}`);

// True for the id of an Instagram account or a Facebook Page
export const isOrganicId = (id) => /^\d+$/.test(id);
export const isMetaAdAccountId = (id) => /^act_\d+$/.test(id);

// The two ids that every call to Google Ads needs, or an error that says which one is wrong
export function getGoogleIds({ ad_account_id, manager_id }) {
  const customerId = cleanGoogleId(ad_account_id);
  const managerId = cleanGoogleId(manager_id ?? "");
  if (!GOOGLE_ID_PATTERN.test(customerId)) {
    throw providerError("Google Ads Customer ID should be digits only (e.g. 1234567890).");
  }
  if (!managerId) throw providerError(`Manager ID is required when connecting via ${BRAND_NAME}’s MCC.`);
  if (!GOOGLE_ID_PATTERN.test(managerId)) {
    throw providerError("Google Ads Manager ID should be digits only (e.g. 1234567890).");
  }
  return { customerId, managerId };
}
