// The outline of a stats cell with the mouse or the keyboard on it. The card cuts off its corners, so a plain square ring
// would lose its own. This one follows the inner corners of the card (rounded-xl minus its 1px border)
export const STAT_CARD_HOVER_CLASS =
  "relative outline-none after:pointer-events-none after:absolute after:inset-0 after:rounded-[calc(var(--radius-xl)-1px)] after:border after:border-primary after:opacity-0 after:transition-opacity hover:after:opacity-100 focus-visible:after:opacity-100";
