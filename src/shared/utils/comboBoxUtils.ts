import { cn } from "@/shared/lib/utils";
import type { ComboBoxMode, ComboBoxOption } from "@/shared/types/selectControls";

export const comboBoxInputClassName = cn(
  "w-full cursor-text rounded-lg border border-ring/60 bg-background py-2 pl-3 pr-10 text-sm text-foreground shadow-xs outline-none transition-colors",
  "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25",
  "dark:border-input dark:bg-muted/40",
);

export const comboBoxOptionClassName = (isSelected: boolean) =>
  cn(
    "flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors",
    "hover:bg-secondary hover:text-secondary-foreground",
    "focus-visible:bg-secondary focus-visible:text-secondary-foreground focus-visible:outline-none",
    isSelected && "bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary",
  );

export function filterComboBoxOptions(
  options: ComboBoxOption[],
  filterText: string,
  mode: ComboBoxMode,
): ComboBoxOption[] {
  const search = filterText.trim().toLowerCase();
  if (mode === "value" && search === "") {
    return options;
  }

  return options.filter((option) => {
    const haystack = `${option.label} ${option.group ?? ""}`.toLowerCase();
    return haystack.includes(search);
  });
}
