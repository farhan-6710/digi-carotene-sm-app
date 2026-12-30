// True for text with something in it
export function isFilled(value) {
  return typeof value === "string" && value.trim() !== "";
}

// True for a list of such texts. An empty list is fine
export const isTextList = (value) => Array.isArray(value) && value.every(isFilled);
