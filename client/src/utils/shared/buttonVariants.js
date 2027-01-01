import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button touch-area relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-sm font-semibold whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Teal, the main action
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        // Grey, without a border
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "border-input bg-card text-foreground hover:bg-accent aria-expanded:bg-accent",
        ghost: "text-foreground hover:bg-accent aria-expanded:bg-accent",
        // Soft red, for delete
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/15",
        link: "text-primary underline-offset-4 hover:underline",
      },
      // 32 px for the actions of a page, 28 px inside rows and toolbars, inline for a link in a text or above a field
      size: {
        default: "h-9 gap-1.5 px-3",
        sm: "h-8 gap-1.5 px-2.5",
        icon: "size-9",
        "icon-sm": "size-8",
        inline: "h-auto gap-1",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);
