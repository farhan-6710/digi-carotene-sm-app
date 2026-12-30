// What someone typed in the search of a list, as a pattern for the filter "imatch". Every character means itself.
// Null when nothing was typed
export function toSearchPattern(text) {
  const typed = typeof text === "string" ? text.trim() : "";
  return typed ? typed.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&") : null;
}

// The same pattern inside .or(), where a comma or bracket would end it without the quotes
export const quoteForOr = (pattern) => `"${pattern.replace(/["\\]/g, "\\$&")}"`;
