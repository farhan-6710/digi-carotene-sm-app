import { useLayoutEffect, useRef } from "react";
import "@aejkatappaja/phantom-ui";

import type { PhantomProps } from "@/shared/types/components";
import type { PhantomElement } from "@/shared/types/skeleton";
import { mergeSkeletonBlocks } from "@/shared/utils/mergeSkeletonBlocks";

/**
 * Loading state: phantom-ui measures the real layout inside and shimmers over it (it also handles
 * `inert`, `aria-busy` and reduced motion). Render it only while loading: its host clips overflow.
 */
export function Phantom({ children }: PhantomProps) {
  const hostRef = useRef<PhantomElement>(null);

  // phantom-ui has no option for this: merge touching blocks after it measures, before it draws.
  // This reaches into phantom-ui internals (pinned at 1.6.1). If an upgrade changes them, skip the
  // merge: skeletons still draw, only less tidy.
  useLayoutEffect(() => {
    const host = hostRef.current;
    const original = host?.willUpdate;
    if (!host || typeof original !== "function") return;
    host.willUpdate = (changed) => {
      original.call(host, changed);
      if (changed?.has?.("_blocks") && Array.isArray(host._blocks)) host._blocks = mergeSkeletonBlocks(host._blocks);
    };
  }, []);

  // phantom-ui only draws child elements, which loses text beside an icon. Mark those as one block.
  useLayoutEffect(() => {
    for (const element of hostRef.current?.querySelectorAll("*") ?? []) {
      const hasText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      // A progress indicator is translated outside its track, so measure the track only.
      const isProgress = element.getAttribute("data-slot") === "progress";
      if (isProgress || (hasText && element.children.length > 0)) element.setAttribute("data-shimmer-no-children", "");
    }
  });

  return (
    <phantom-ui
      ref={hostRef}
      loading
      class="block w-full min-w-0"
      background-color="var(--muted)"
      shimmer-color="color-mix(in oklab, var(--card) 70%, transparent)"
      fallback-radius={6}
    >
      {children}
    </phantom-ui>
  );
}
