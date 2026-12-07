import { useEffect, useRef } from "react";

/** Scrolls the new-content card into view after it renders (two frames, so layout has settled). */
export function useScrollToDraft(draft: object | null, focusKey: number) {
  const draftRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!draft) return;
    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => {
        draftRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      });
    });
    return () => {
      cancelAnimationFrame(outerFrame);
      if (innerFrame) cancelAnimationFrame(innerFrame);
    };
  }, [draft, focusKey]);

  return draftRef;
}
