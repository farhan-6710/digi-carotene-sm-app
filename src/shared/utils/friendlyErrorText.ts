import { FRIENDLY_ERRORS } from "@/shared/constants/friendlyErrors";

/** Rewords a raw database or network error; any other message is returned unchanged. */
export function friendlyErrorText(message: string): string {
  return FRIENDLY_ERRORS.find(({ pattern }) => pattern.test(message))?.text ?? message;
}
