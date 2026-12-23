import { useContext, useLayoutEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Outlet, useLocation, useMatches } from "react-router";

import { PAGE_MAIN_MOTION } from "@/constants/layout/pageMotion";
import { PageTransitionAnimationContext } from "@/providers/pageTransitionContext";

// The open page, with its animation when another page opens. A new page starts at the top
export function PageTransition({
  mainRef,
  className,
}) {
  const { pathname } = useLocation();
  // Routes may share a `handle.transitionKey` so a section layout (e.g. CRM tabs) stays mounted between its pages.
  const matches = useMatches();
  const transitionKey =
    matches.map((match) => match.handle?.transitionKey).findLast(Boolean) ??
    pathname;
  const animation = useContext(PageTransitionAnimationContext);
  if (!animation) {
    throw new Error(
      "PageTransition must be used within PageTransitionProvider",
    );
  }

  const { isVisible, onExitComplete } = animation;

  useLayoutEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname, mainRef]);

  return (
    <main ref={mainRef} className={className}>
      <AnimatePresence mode="wait" onExitComplete={onExitComplete}>
        {isVisible ? (
          <motion.div
            key={transitionKey}
            className="w-full min-w-0"
            {...PAGE_MAIN_MOTION}
          >
            <Outlet />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
