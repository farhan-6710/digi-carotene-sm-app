import { AUTH_ERRORS } from "@/constants/auth/authErrors";
import { friendlyErrorText } from "@/utils/shared/friendlyErrorText";

// Rewords an error of signing in, signing up or a new password. A message for people stays as it is
export function authErrorText(message) {
  return AUTH_ERRORS.find(({ pattern }) => pattern.test(message))?.text ?? friendlyErrorText(message);
}
