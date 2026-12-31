import { BRAND } from "@brand";

// True in the desktop app, which sets this value itself. False in every browser
export const isDesktopApp = () => globalThis.isTauri === true;

// The start of a link that others open, such as a share link or one in an email. The window of the installed desktop app
// has an address that works only there, so its links go to the website
export function getSiteOrigin() {
  return isDesktopApp() && import.meta.env.PROD ? BRAND.siteUrl : window.location.origin;
}
