// True for text with something in it
export function isFilled(value) {
  return typeof value === "string" && value.trim() !== "";
}
