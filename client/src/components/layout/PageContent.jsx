import { Children } from "react";
import { motion } from "framer-motion";

import {
  SECTION_STAGGER_CONTAINER,
  SECTION_STAGGER_ITEM,
} from "@/constants/layout/pageMotion";
import { cn } from "@/lib/utils";

// The content of a page. Its parts appear one after the other when the page opens. className can change the space
// between them
export function PageContent({ className, children }) {
  return (
    <motion.div
      className={cn("w-full min-w-0 space-y-6", className)}
      variants={SECTION_STAGGER_CONTAINER}
      initial="hidden"
      animate="show"
    >
      {Children.toArray(children).map((child, index) => (
        <motion.div
          // The key of React stays the same when a section above appears, such as an error banner.
          // With the index, everything below would start again and lose what was typed
          key={child.key ?? index}
          className="w-full min-w-0 space-y-6"
          variants={SECTION_STAGGER_ITEM}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
