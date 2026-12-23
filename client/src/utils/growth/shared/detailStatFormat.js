// Meta targeting / creative summaries: the text, or an em dash when blank
export function summaryOrDash(value) {
  return value?.trim() ? value : "—";
}
