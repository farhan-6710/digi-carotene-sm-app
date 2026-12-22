import { createContext, useContext } from "react";

/** Public API — sidebar links and transition navigation. */
export const PageTransitionContext = createContext(null);

export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) {
    throw new Error(
      "usePageTransition must be used within PageTransitionProvider",
    );
  }
  return context;
}

/** Internal — lets `PageTransitionMain` run the exit/enter animation. */
export const PageTransitionAnimationContext = createContext(null);
