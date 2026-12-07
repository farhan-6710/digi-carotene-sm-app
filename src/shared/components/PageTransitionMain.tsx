import { useContext, useLayoutEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Outlet, useLocation } from "react-router";

import { PAGE_MAIN_MOTION } from "@/shared/constants/pageMotion";
import { PageTransitionAnimationContext } from "@/shared/providers/pageTransitionContext";
import type { PageTransitionMainProps } from "@/shared/types/sharedComponents";

export function PageTransitionMain({
  mainRef,
  className,
}: PageTransitionMainProps) {
  const { pathname } = useLocation();
  const animation = useContext(PageTransitionAnimationContext);
  if (!animation) {
    throw new Error(
      "PageTransitionMain must be used within PageTransitionProvider",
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
            key={pathname}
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
