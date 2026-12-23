export const EXPIRED_LINK_TEXT = "This link is too old or was already used. Sign in, or ask for a new one.";

// Messages of the login service and of Google in words for people. The first match wins
export const AUTH_ERRORS = [
  { pattern: /invalid login credentials/i, text: "The email or the password is wrong. Try again, or choose a new password." },
  { pattern: /email not confirmed/i, text: "Open the link in our email first, then sign in. Look in your spam folder too." },
  { pattern: /already (been )?registered|user already exists/i, text: "This email already has an account. Sign in instead." },
  { pattern: /rate limit|for security purposes/i, text: "Too many tries. Wait a few minutes and try again." },
  { pattern: /weak|easy to guess/i, text: "This password is easy to guess. Choose a longer one." },
  { pattern: /should be different from the old/i, text: "This is your old password. Choose a new one." },
  { pattern: /validate email|email address .*invalid/i, text: "This email address is not valid. Check it for typing mistakes." },
  { pattern: /access_denied|user denied|consent/i, text: "You did not finish signing in with Google. Try again." },
  { pattern: /flow state|code verifier|auth code/i, text: "Signing in with Google did not work. Try again." },
  { pattern: /refresh token/i, text: EXPIRED_LINK_TEXT },
];
