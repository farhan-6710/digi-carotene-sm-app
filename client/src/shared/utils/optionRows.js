/** Inserts a group heading row whenever the option group changes. */
export function groupOptionRows(options) {
  const rows = [];
  let lastGroup;

  for (const option of options) {
    const group = option.group?.trim();
    if (group && group !== lastGroup) {
      rows.push({ type: "group", label: group });
      lastGroup = group;
    }
    rows.push({ type: "option", option });
  }

  return rows;
}
