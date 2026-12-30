import { createContext } from "react";

// True inside a LoadingSkeleton, and inside a sheet that shows the parts of a page: FadeIn moves nothing there
export const StandStillContext = createContext(false);
