import { MIN_AUTH_PASSWORD_LENGTH } from "@/constants/auth/auth";

// Returns an error message, or null when the new password can be saved.
export function validateNewPassword(password, confirm) {
  if (password.length < MIN_AUTH_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_AUTH_PASSWORD_LENGTH} characters.`;
  }
  if (password !== confirm) {
    return "Passwords do not match.";
  }
  return null;
}
