import { ACCOUNT_PASSWORD_MIN_LENGTH } from "@/shared/constants/accountPassword";

/** Returns an error message, or null when the new password can be saved. */
export function validateNewPassword(password: string, confirm: string): string | null {
  if (password.length < ACCOUNT_PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${ACCOUNT_PASSWORD_MIN_LENGTH} characters.`;
  }
  if (password !== confirm) {
    return "Passwords do not match.";
  }
  return null;
}
