import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button touch-area relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-sm font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        accent: "bg-accent text-accent-foreground hover:bg-accent/90",
        outline:
          "border-border bg-card text-foreground hover:bg-muted aria-expanded:bg-muted",
        ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        "destructive-outline":
          "border-destructive/50 bg-card text-destructive hover:bg-destructive/10",
        link: "text-primary underline-offset-4 hover:underline",
      },
      // 36 px for the actions of a page, 31 px inside rows and toolbars, inline for a link in a text or above a field
      size: {
        default: "h-10 gap-2 px-4",
        sm: "h-8.5 gap-1.5 px-3",
        icon: "size-10",
        "icon-sm": "size-8.5",
        inline: "h-auto gap-1",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
