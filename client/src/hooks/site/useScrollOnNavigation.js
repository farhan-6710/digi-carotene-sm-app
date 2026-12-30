import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

import { REDUCED_MOTION_QUERY } from "@/constants/shared/reducedMotion";

const RETRY_MS = 50;
const MAX_TRIES = 20;

// Scrolls to a section of the page. Tries again until the section is there, because a page opens a moment later
function scrollToSection(id, tries = 0) {
  const section = document.getElementById(id);
  if (section) {
    section.scrollIntoView({ behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? "instant" : "smooth" });
    return;
  }
  if (tries < MAX_TRIES) window.setTimeout(() => scrollToSection(id, tries + 1), RETRY_MS);
}

// After every click on a link: scrolls to the section in the address, such as /#contact, or to the top of the page.
// The top of the same page is reached smoothly, a new page starts there at once.
// The back button returns to the same place, which the browser does itself
export function useScrollOnNavigation() {
  const { key, hash, pathname } = useLocation();
  const navigationType = useNavigationType();
  const lastPathname = useRef(null);

  useEffect(() => {
    const isSamePage = lastPathname.current === pathname;
    lastPathname.current = pathname;

    if (hash) {
      scrollToSection(hash.slice(1));
    } else if (navigationType !== "POP") {
      const isSmooth = isSamePage && !window.matchMedia(REDUCED_MOTION_QUERY).matches;
      window.scrollTo({ top: 0, behavior: isSmooth ? "smooth" : "instant" });
    }
  }, [key, hash, pathname, navigationType]);
}
