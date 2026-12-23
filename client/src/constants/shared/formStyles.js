import { cn } from "@/lib/utils";

export const formFieldClassName = cn(
  "mt-2 w-full rounded-lg border border-brand/60 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors",
  "placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "dark:border-input dark:bg-muted/40",
);
