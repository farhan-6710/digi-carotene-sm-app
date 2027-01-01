import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

// light: a tint of the colour. outline: only the text has the colour. What each colour means: docs/DESIGN.md
const badgeVariants = cva(
  "inline-flex h-5.5 w-fit min-w-5.5 shrink-0 items-center justify-center gap-1 rounded-sm border px-1.5 text-xs font-semibold whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-3",
  {
    variants: {
      variant: {
        "neutral-light": "border-border bg-muted text-foreground",
        "primary-light": "border-primary/20 bg-primary/10 text-primary dark:border-primary/40 dark:bg-primary/20",
        "success-light": "border-success/20 bg-success/10 text-success-foreground",
        "warning-light": "border-warning/20 bg-warning/10 text-warning-foreground",
        "info-light": "border-info/20 bg-info/10 text-info-foreground",
        "destructive-light": "border-destructive/20 bg-destructive/10 text-destructive-foreground",
        "neutral-outline": "text-foreground",
        "primary-outline": "text-primary",
        "success-outline": "text-success",
        "warning-outline": "text-warning",
        "info-outline": "text-info",
        "destructive-outline": "text-destructive",
      },
    },
    defaultVariants: {
      variant: "neutral-light",
    },
  },
);

// A small label, such as a status or a number
function Badge({ className, variant, ...props }) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant, className }))} {...props} />;
}

export { Badge };
