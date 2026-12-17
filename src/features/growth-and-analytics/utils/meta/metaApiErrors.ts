import { BRAND } from "@/shared/constants/brand";

type MetaGraphError = {
  message?: string;
  type?: string;
  code?: number;
  error_subcode?: number;
  error_user_title?: string;
  error_user_msg?: string;
};

/** Prefer Meta’s own user-facing text when present; otherwise the API message. */
function metaRawMessage(error: MetaGraphError | string): string {
  if (typeof error === "string") return error.trim();
  const userMsg = error.error_user_msg?.trim();
  if (userMsg) return userMsg;
  const userTitle = error.error_user_title?.trim();
  const apiMsg = error.message?.trim();
  if (userTitle && apiMsg) return `${userTitle}: ${apiMsg}`;
  return apiMsg || userTitle || "Meta rejected the request.";
}

const includesAny = (text: string, phrases: string[]) => phrases.some((phrase) => text.includes(phrase));

const NOT_FOUND = [
  "does not exist",
  "unsupported get request",
  "nonexisting field",
  "invalid id",
  "unknown path components",
];
const BAD_TOKEN = [
  "session has expired",
  "error validating access token",
  "invalid oauth access token",
  "access token expired",
];
/** Meta often says "permission" for a wrong or unlinked ad account too. */
const NOT_ASSIGNED = ["access this object", "access the object", "not authorized", "cannot access"];

/**
 * Maps Meta Graph errors to short, actionable copy. The first match wins, so the order matters.
 * Only clear cases are remapped; anything else keeps Meta's own message.
 */
export function formatMetaApiError(errorOrMessage: MetaGraphError | string, accountName?: string): string {
  const message = metaRawMessage(errorOrMessage);
  const text = message.toLowerCase();
  const code = typeof errorOrMessage === "object" ? errorOrMessage.code : undefined;
  const label = accountName ? ` (${accountName})` : "";
  const systemUser = `${BRAND.name}’s system user`;

  if (code === 803 || includesAny(text, NOT_FOUND)) {
    return `Meta could not find this account id${label}. Check the Account ID and try again.`;
  }

  // (#190) means a bad token, or that the call needs a Page token.
  const isTokenError = code === 190 || includesAny(text, BAD_TOKEN);
  if (text.includes("page access token") || (isTokenError && text.includes("page access"))) {
    return `Facebook Page Insights need a Page Access Token${label}. Assign the Page to ${systemUser} (ANALYZE or higher).`;
  }
  if (isTokenError) {
    return `Meta access token expired${label}. An admin needs to set a new system user token in the growth-proxy secrets.`;
  }

  // (#10) almost always means the asset is not assigned to the agency system user.
  if (code === 10 || text.includes("application does not have permission")) {
    return `${BRAND.name}’s token cannot access this Meta account${label}. In Business Manager: accept partner access, then assign this Page / Instagram / Ad Account to ${systemUser} (full control). Regenerating the same token will not fix it. Meta said: ${message}`;
  }

  if (code === 200 || text.includes("permission")) {
    return includesAny(text, NOT_ASSIGNED)
      ? `This Meta account id is not available with the pasted token${label}. Confirm the Account ID is correct and assigned to ${systemUser}.`
      : `Missing Meta permissions${label}. Use a token with insights access for this account. Meta said: ${message}`;
  }

  return message;
}
