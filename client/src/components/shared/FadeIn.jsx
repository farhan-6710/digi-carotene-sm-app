import { useContext, useEffect, useRef, useState } from "react";
import { m, useAnimationControls, useInView, useReducedMotion } from "framer-motion";

import { getEntranceDelay } from "@/lib/entranceTimes";
import { StandStillContext } from "@/lib/standStillContext";

const EASE = [0.22, 1, 0.36, 1];

// Where each kind comes from
const KINDS = {
  heading: { from: { opacity: 0, y: 12, filter: "blur(6px)" }, duration: 0.7 },
  card: { from: { opacity: 0, y: 24, filter: "blur(6px)" }, duration: 0.75 },
  sidebar: { from: { opacity: 0, x: -20 }, duration: 0.45 },
  header: { from: { opacity: 0, y: -14 }, duration: 0.45 },
};

// Brings a part of the page in softly, once, after the part before it. A card waits until it is scrolled into view.
// Around whole cards and sections, never around a row of a list. Tabs and switches come in with the page (PageLayout), and
// stand still when another one is chosen.
// as: the element it becomes, such as "section" or "li". isStill: shows it at once
export function FadeIn({ kind = "card", as = "div", isStill = false, ...props }) {
  const mustStandStill = useContext(StandStillContext);
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);
  const controls = useAnimationControls();
  const isInView = useInView(ref, { once: true });
  // Decided once: to change it later would build everything inside again, and lose what was typed
  const [standsStill] = useState(isStill || mustStandStill || Boolean(reducedMotion));
  const isReady = kind !== "card" || isInView;

  useEffect(() => {
    if (standsStill || !isReady) return;
    controls.start({
      opacity: 1,
      x: 0,
      y: 0,
      filter: "blur(0px)",
      transition: { delay: getEntranceDelay(kind, ref.current.parentElement), duration: KINDS[kind].duration, ease: EASE },
      // A filter that stays would hold fixed elements inside it, and blur the text
      transitionEnd: { filter: "none" },
    });
  }, [controls, kind, isReady, standsStill]);

  if (standsStill) {
    const Tag = as;
    return <Tag {...props} />;
  }
  const MotionTag = m[as];
  return <MotionTag ref={ref} initial={KINDS[kind].from} animate={controls} {...props} />;
}
