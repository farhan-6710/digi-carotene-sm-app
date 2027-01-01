import { cn } from "@/lib/utils";

// The name above a field
export const FIELD_LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

// The box of a filter that is on, and the Filter button while one is
export const FILTER_ON_CLASS = "border-primary bg-chosen hover:bg-chosen";

// A plain text area or field, with the look of Input
export const formFieldClassName = cn(
  "mt-2 w-full [&:is(input)]:h-9 rounded-md border border-input bg-card px-3 py-2 text-base font-normal text-foreground transition-colors outline-none sm:text-sm",
  "placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
  "disabled:cursor-not-allowed disabled:opacity-50",
);
