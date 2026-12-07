/** Adds https:// to a user-typed link that has no scheme. */
export function toExternalUrl(url: string): string {
  return url.startsWith("http") ? url : `https://${url}`;
}
