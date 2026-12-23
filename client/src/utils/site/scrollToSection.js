import { REDUCED_MOTION_QUERY } from "@/constants/shared/reducedMotion";

const RETRY_MS = 50;
const MAX_TRIES = 20;

// Scrolls to a section of the page. Tries again until the section is there, because a page opens a moment later
export function scrollToSection(id, tries = 0) {
  const section = document.getElementById(id);
  if (section) {
    section.scrollIntoView({ behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? "instant" : "smooth" });
    return;
  }
  if (tries < MAX_TRIES) window.setTimeout(() => scrollToSection(id, tries + 1), RETRY_MS);
}
