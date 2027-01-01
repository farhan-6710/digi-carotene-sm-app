// A line and a tint above a whole number card that can be clicked. They lie above the panel, because its border would cover them
export const STAT_CARD_CLICK_CLASS =
  "relative isolate cursor-pointer rounded-xl outline-none after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-xl after:transition-colors hover:after:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
// The mark of the chosen card. It changes at once, it does not slide as in tabs
export const STAT_CARD_CHOSEN_CLASS = "after:border-2 after:border-primary";

// The colours of a number card, for its icon and for a soft light in the corner behind it. What each means: docs/DESIGN.md
export const STAT_CARD_COLORS = {
  primary: { icon: "bg-primary/10 text-primary", light: "from-primary/10" },
  success: { icon: "bg-success/10 text-success", light: "from-success/10" },
  info: { icon: "bg-info/10 text-info", light: "from-info/10" },
  warning: { icon: "bg-warning/15 text-warning", light: "from-warning/10" },
  destructive: { icon: "bg-destructive/10 text-destructive", light: "from-destructive/10" },
  neutral: { icon: "bg-muted text-muted-foreground", light: "from-transparent" },
};
