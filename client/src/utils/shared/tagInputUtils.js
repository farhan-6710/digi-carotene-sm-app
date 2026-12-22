/** Trims and collapses whitespace for a user-entered tag. */
export function normalizeTagInput(raw) {
  return raw.trim().replace(/\s+/g, " ");
}

export function isDuplicateTag(tags, candidate) {
  const normalized = candidate.toLowerCase();
  return tags.some((tag) => tag.toLowerCase() === normalized);
}
