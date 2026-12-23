// Trims and collapses whitespace for a user-entered tag.
export function normalizeTagInput(raw) {
  return raw.trim().replace(/\s+/g, " ");
}

// Whether the tag is already in the list, in capitals or not
export function isDuplicateTag(tags, candidate) {
  const normalized = candidate.toLowerCase();
  return tags.some((tag) => tag.toLowerCase() === normalized);
}
