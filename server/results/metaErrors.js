// Meta's own text for people when it sends one, otherwise its technical message
function metaRawMessage(error) {
  if (typeof error === "string") return error.trim();
  const userMsg = error.error_user_msg?.trim();
  if (userMsg) return userMsg;
  const userTitle = error.error_user_title?.trim();
  const apiMsg = error.message?.trim();
  if (userTitle && apiMsg) return `${userTitle}: ${apiMsg}`;
  return apiMsg || userTitle || "Meta rejected the request.";
}

const includesAny = (text, phrases) => phrases.some((phrase) => text.includes(phrase));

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
// Meta often says "permission" for a wrong or unlinked ad account too
const NOT_ASSIGNED = ["access this object", "access the object", "not authorized", "cannot access"];

// Turns an error of Meta into a short text that says what to do. The first match wins, so the order matters.
// Only clear cases get a text of our own, anything else keeps Meta's message
export function formatMetaApiError(errorOrMessage) {
  const message = metaRawMessage(errorOrMessage);
  const text = message.toLowerCase();
  const code = typeof errorOrMessage === "object" ? errorOrMessage.code : undefined;

  if (code === 803 || includesAny(text, NOT_FOUND)) {
    return `Meta could not find this account id. Check the Account ID and try again.`;
  }

  // (#190) means a bad token, or that the call needs a Page token
  const isTokenError = code === 190 || includesAny(text, BAD_TOKEN);
  if (text.includes("page access token") || (isTokenError && text.includes("page access"))) {
    return `Facebook Page Insights need a Page Access Token. Assign the Page to your agency’s system user (ANALYZE or higher).`;
  }
  if (isTokenError) {
    return "The Meta key is wrong or expired. Replace it in Settings → Organisation.";
  }

  // (#10) almost always means the asset is not assigned to the agency system user
  if (code === 10 || text.includes("application does not have permission")) {
    return `Your agency’s key cannot access this Meta account. In Business Manager: accept partner access, then assign this Page / Instagram / Ad Account to your agency’s system user (full control). A new key will not fix it. Meta said: ${message}`;
  }

  if (code === 200 || text.includes("permission")) {
    return includesAny(text, NOT_ASSIGNED)
      ? `This Meta account id is not available with your agency’s key. Confirm the Account ID is correct and assigned to your agency’s system user.`
      : `Missing Meta permissions. Use a token with insights access for this account. Meta said: ${message}`;
  }

  return message;
}
