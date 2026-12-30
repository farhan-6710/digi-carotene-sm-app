import { cn } from "@/lib/utils";

export const comboBoxInputClassName = cn(
  "h-10 w-full cursor-text rounded-md border border-border bg-card pl-3 pr-10 text-base font-normal text-foreground outline-none transition-colors sm:text-sm",
  "placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
);

export const comboBoxOptionClassName = (isSelected) =>
  cn(
    "flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors",
    "hover:bg-secondary hover:text-secondary-foreground",
    "focus-visible:bg-secondary focus-visible:text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
    isSelected && "bg-secondary text-secondary-foreground",
  );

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
