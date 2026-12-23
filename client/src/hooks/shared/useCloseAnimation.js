import { useEffect } from "react";
import { usePresence } from "framer-motion";

// A little longer than the closing animation of a sheet
const CLOSE_MS = 250;

// Lets a sheet or popup play its closing animation, when it stands in <AnimatePresence> and is taken away while it is
// open. Returns the "open" to give to it
export function useCloseAnimation(open) {
  const [isStaying, remove] = usePresence();

  useEffect(() => {
    if (isStaying) return;
    const timer = setTimeout(remove, open ? CLOSE_MS : 0);
    return () => clearTimeout(timer);
  }, [isStaying, remove, open]);

  return isStaying ? open : false;
}
