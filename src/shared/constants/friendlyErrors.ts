/**
 * Database and network errors reworded for people. Checked in order; the first match wins.
 * Messages the app writes itself (RPCs raise readable text) match none and are shown as they are.
 */
export const FRIENDLY_ERRORS: { pattern: RegExp; text: string }[] = [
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
