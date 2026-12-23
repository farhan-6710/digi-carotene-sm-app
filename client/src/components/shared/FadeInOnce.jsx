import { useContext, useState } from "react";

import { StandStillContext } from "@/lib/standStillContext";

// Around parts that a skeleton replaces while they load, such as the numbers of another period: they come in softly the
// first time, and stand still each time they are built again. isShown: false while the skeleton is there
export function FadeInOnce({ isShown, children }) {
  const mustStandStill = useContext(StandStillContext);
  const [wasShown, setWasShown] = useState(isShown);
  const [isAgain, setIsAgain] = useState(false);
  if (isShown && !wasShown) setWasShown(true);
  if (!isShown && wasShown && !isAgain) setIsAgain(true);

  return <StandStillContext.Provider value={mustStandStill || isAgain}>{children}</StandStillContext.Provider>;
}
