// The options whose name contains the search text
export function filterComboBoxOptions(options, filterText, mode) {
  const search = filterText.trim().toLowerCase();
  if (mode === "value" && search === "") {
    return options;
  }

  return options.filter((option) => {
    const haystack = `${option.label} ${option.group ?? ""}`.toLowerCase();
    return haystack.includes(search);
  });
}
