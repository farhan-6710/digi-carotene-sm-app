// A line and a tint above a whole number card that can be clicked. They lie above the panel, because its border would cover them
export const STAT_CARD_CLICK_CLASS =
  "relative isolate cursor-pointer rounded-xl outline-none after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-xl after:transition-colors hover:after:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
// The mark of the chosen card. It changes at once, it does not slide as in tabs
export const STAT_CARD_CHOSEN_CLASS = "after:border-2 after:border-primary";
