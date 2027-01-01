const ACTION_LABELS = ["", "Actions", "Edit"];

// Turns the rows of a table into small cards on a phone: the check box, the name and the buttons on the first line, then
// the other columns two by two, each with its column name above it
export function getPhoneTableStyles(tableId, columns) {
  const row = `[data-table="${tableId}"] .grid`;
  const nameIndex = columns[0].id === "bulk" ? 1 : 0;

  const cellStyles = columns.map((column, index) => {
    const cell = `${row} > :nth-child(${index + 1})`;
    if (index < nameIndex) return `${cell} { order: -3; align-self: center; }`;
    if (index === nameIndex) return `${cell} { order: -2; flex: 1 1 50%; align-self: center; font-weight: 500; }`;
    if (ACTION_LABELS.includes(column.label)) return `${cell} { order: -1; align-self: center; }`;
    return `${cell} { flex: 0 0 calc(50% - 8px); }
      ${cell}::before { content: ${JSON.stringify(column.label)}; }`;
  });

  return `@media (width < 48rem) {
    ${row} { display: flex; flex-wrap: wrap; align-items: start; gap: 6px 16px; }
    ${row} > * { margin: 0; flex-wrap: wrap; text-align: left; white-space: normal; overflow-wrap: anywhere; }
    ${row} > ::before { display: block; flex-basis: 100%; font-size: var(--text-xs); font-weight: 400; color: var(--muted-foreground); }
    ${cellStyles.join("\n")}
  }`;
}
