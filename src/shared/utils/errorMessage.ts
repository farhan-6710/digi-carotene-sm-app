/** The error's message when it is an `Error`, else the fallback text. */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
