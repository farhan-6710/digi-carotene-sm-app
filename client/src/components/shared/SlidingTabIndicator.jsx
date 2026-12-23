import { useId } from "react";
import { m } from "framer-motion";

import { cn } from "@/lib/utils";

const SLIDE = { duration: 0.25, ease: [0.22, 1, 0.36, 1] };

// What shows the chosen item of a group, such as a pill or a line. Render it only in that item, and it slides there from
// the last one. The item needs `relative isolate`.
// id: the same for all items of one group. radius: in px, so the corners keep their shape while the width changes
export function SlidingTabIndicator({ id, radius = 10, className }) {
  // New in every item, so it slides only when the choice changes, not when the page around it moves
  const itemId = useId();

  return (
    <m.span
      layoutId={id}
      layoutDependency={itemId}
      transition={SLIDE}
      style={{ borderRadius: radius }}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
    />
  );
}
