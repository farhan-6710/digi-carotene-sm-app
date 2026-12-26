import { useContext, useEffect, useState } from "react";

import { StandStillContext } from "@/lib/standStillContext";

// The title of the page that was open last. The page of one record has no such title, so it gives the text of its link back
let lastHeading = null;

// True when the page before had the same title, such as another tab of Tasks. Then only the content below the tabs is new.
// Without a heading it changes nothing
export function useIsSamePage(heading) {
  const mustStandStill = useContext(StandStillContext);
  const [isSamePage] = useState(() => heading === lastHeading);

  useEffect(() => {
    if (heading && !mustStandStill) lastHeading = heading;
  }, [heading, mustStandStill]);

  return isSamePage;
}
