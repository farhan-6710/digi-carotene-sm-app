import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// The look of FadeIn, but quicker
const HIDDEN = { opacity: 0, transform: "translateY(12px)", filter: "blur(6px)" };
const SHOWN = { opacity: 1, transform: "none", filter: "none" };
const TIMING = { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

// Around what a choice shows, never around the choice itself: it comes in softly each time `tab` changes. `tab` is the
// choice: a tab, a day, a period or a page of a list. Nothing inside is built again, so what was typed stays.
// as: the element it becomes, such as "ul"
export function FadeInOnChange({ tab, as: Tag = "div", ...props }) {
  const ref = useRef(null);
  const lastTab = useRef(tab);
  const reducedMotion = useReducedMotion();

  // Before the new content is painted, so it never flashes
  useLayoutEffect(() => {
    if (lastTab.current === tab) return;
    lastTab.current = tab;
    if (!reducedMotion) ref.current.animate([HIDDEN, SHOWN], TIMING);
  }, [tab, reducedMotion]);

  return <Tag ref={ref} {...props} />;
}
