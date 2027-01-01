import { createCn } from "cn/config";

// Joins class names. Of two that set the same thing, the last one wins.
// It has to know the three named spaces of index.css, so that `p-0` wins over `p-card`
export const cn = createCn({
  extend: { theme: { spacing: ["card", "section", "controls"] } },
});
