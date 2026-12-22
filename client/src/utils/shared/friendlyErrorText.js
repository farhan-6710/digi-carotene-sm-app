import { FRIENDLY_ERRORS } from "@/constants/shared/friendlyErrors";

/** Rewords a raw database or network error; any other message is returned unchanged. */
export function friendlyErrorText(message) {
  return FRIENDLY_ERRORS.find(({ pattern }) => pattern.test(message))?.text ?? message;
}
