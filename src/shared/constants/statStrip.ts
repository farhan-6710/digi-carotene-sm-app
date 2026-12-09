/**
 * Hover / keyboard-focus outline for a clickable cell in a hairline stat strip.
 * A plain ring is square, so the strip's `rounded-xl overflow-hidden` clips its corners.
 * This outline sits flush on the cell with the strip's inner radius (rounded-xl minus its 1px border),
 * so on corner cells it follows the clipped curve exactly.
 */
export const STRIP_CELL_HOVER_CLASS =
  "relative outline-none after:pointer-events-none after:absolute after:inset-0 after:rounded-[calc(var(--radius-xl)-1px)] after:border after:border-primary after:opacity-0 after:transition-opacity hover:after:opacity-100 focus-visible:after:opacity-100";
