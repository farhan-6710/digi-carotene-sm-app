/** Reasons offered for the target closed stage; uncategorised ones are offered for both. */
export function lostReasonOptions(items, stage) {
  return items
    .filter((item) => !item.category || item.category === "both" || !stage || item.category === stage)
    .map((item) => ({ value: item.key, label: item.label }));
}
