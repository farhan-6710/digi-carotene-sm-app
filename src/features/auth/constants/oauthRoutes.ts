/** OAuth popup callback — same origin for login and signup. */
export const OAUTH_CALLBACK_PATH = "/auth/oauth-callback";

export const OAUTH_CALLBACK_MESSAGE_TYPE = "digi-carotene-oauth-callback";

/** Google always shows its account chooser, so a different account than the Chrome profile's can be picked. */
export const OAUTH_QUERY_PARAMS: Partial<Record<string, Record<string, string>>> = {
  google: { prompt: "select_account" },
};
