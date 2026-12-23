import { useLayoutEffect, useRef } from "react";
import "@aejkatappaja/phantom-ui";

import { StandStillContext } from "@/lib/standStillContext";

// The grey shimmer while something loads. phantom-ui measures the layout inside and draws over it. It also handles
// `inert`, `aria-busy` and reduced motion. Show it only while loading: it cuts off what is larger than its box
export function LoadingSkeleton({ className = "block w-full min-w-0", children }) {
  const skeletonRef = useRef(null);

  // phantom-ui loses a text that stands beside an icon. Mark such an element, so it is drawn as one block
  useLayoutEffect(() => {
    for (const element of skeletonRef.current.querySelectorAll("*")) {
      const hasText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (hasText && element.children.length > 0) element.setAttribute("data-shimmer-no-children", "");
    }
  });

  return (
    <phantom-ui
      ref={skeletonRef}
      loading
      class={className}
      background-color="var(--muted)"
      shimmer-color="color-mix(in oklab, var(--card) 70%, transparent)"
      fallback-radius={6}
    >
      <StandStillContext.Provider value={true}>{children}</StandStillContext.Provider>
    </phantom-ui>
  );
}
