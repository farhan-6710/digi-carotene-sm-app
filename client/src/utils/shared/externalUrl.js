// The address of a link that a user typed, with https:// in front when it is missing
export function toExternalUrl(url) {
  const trimmed = url?.trim() ?? "";
  if (!trimmed || trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return `https://${trimmed}`;
}
