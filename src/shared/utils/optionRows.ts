import type { OptionRow } from "@/shared/types/selectControls";

/** Inserts a group heading row whenever the option group changes. */
export function groupOptionRows<T extends { group?: string }>(options: T[]): OptionRow<T>[] {
  const rows: OptionRow<T>[] = [];
  let lastGroup: string | undefined;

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
