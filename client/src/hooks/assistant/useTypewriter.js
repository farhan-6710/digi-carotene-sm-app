import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

// The rest of the text is shown within about half a second
const CATCH_UP_FRAMES = 30;

// Shows a text a few letters at a time, so the pieces of an answer read as typing. A text that is not new is there at
// once, and so is every text with reduced motion
export function useTypewriter(text, isNew) {
  const isReduced = useReducedMotion();
  const [length, setLength] = useState(isNew ? 0 : text.length);

  useEffect(() => {
    if (isReduced || length >= text.length) return;
    const frame = requestAnimationFrame(() => setLength(length + Math.ceil((text.length - length) / CATCH_UP_FRAMES)));
    return () => cancelAnimationFrame(frame);
  }, [isReduced, length, text.length]);

  return isReduced ? text : text.slice(0, length);
}
