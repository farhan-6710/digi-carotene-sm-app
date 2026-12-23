import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button touch-area relative inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-sidebar text-foreground hover:bg-muted/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground !border !border-muted-foreground/20",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/35",
        "destructive-outline":
          "border border-destructive bg-transparent text-destructive hover:border-destructive/55 hover:bg-destructive/10 focus-visible:ring-destructive/25 dark:border-destructive/50 dark:hover:bg-destructive/15 dark:text-destructive",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-4",
        sm: "h-8.5 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4",
        xs: "h-8.5 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-10",
        "icon-lg": "size-10",
        "icon-sm": "size-8.5",
        "icon-xs": "size-8.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
