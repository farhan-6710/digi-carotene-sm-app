// Database and network errors in words for people. The first match wins. Messages that the server writes itself match none
// and stay as they are
const FRIENDLY_ERRORS = [
  { pattern: /row-level security|permission denied|42501/i, text: "You don't have permission to do that." },
  { pattern: /duplicate key value|23505/i, text: "This already exists." },
  {
    pattern: /violates foreign key constraint|23503/i,
    text: "This is still linked to other records, so it can't be changed or removed.",
  },
  { pattern: /violates (check|not-null) constraint|2351[34]/i, text: "Some details are missing or not valid." },
  { pattern: /PGRST116|multiple \(or no\) rows/i, text: "That record was not found, or you can't open it." },
  { pattern: /JWT expired|invalid JWT|refresh token/i, text: "Your session has expired. Sign in again." },
  { pattern: /statement timeout|57014/i, text: "The server took too long. Try again." },
  {
    pattern: /failed to fetch|networkerror|load failed|network request failed/i,
    text: "Could not reach the server. Check your connection and try again.",
  },
];

// Rewords a raw database or network error; any other message is returned unchanged.
export function friendlyErrorText(message) {
  return FRIENDLY_ERRORS.find(({ pattern }) => pattern.test(message))?.text ?? message;
}
