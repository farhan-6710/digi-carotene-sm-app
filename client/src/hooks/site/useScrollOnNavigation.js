import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

import { scrollToSection } from "@/utils/site/scrollToSection";

// After every click on a link: scrolls to the section in the address, such as /#contact, or to the top of the page.
// The back button returns to the same place, which the browser does itself
export function useScrollOnNavigation() {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1));
    else if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [key, hash, navigationType]);
}
