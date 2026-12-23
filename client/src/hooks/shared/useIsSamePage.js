import { useContext, useEffect, useState } from "react";

import { SkeletonContext } from "@/lib/skeletonContext";

// The title of the page that was open last
let lastHeading = null;

// True when the page before had the same title, such as another tab of Tasks. Then only the content below the tabs is new
export function useIsSamePage(heading) {
  const isSkeleton = useContext(SkeletonContext);
  const [isSamePage] = useState(() => heading === lastHeading);

  useEffect(() => {
    if (!isSkeleton) lastHeading = heading;
  }, [heading, isSkeleton]);

  return isSamePage;
}
