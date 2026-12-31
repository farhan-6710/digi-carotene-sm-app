import { DESKTOP_SIGN_IN_LINK } from "@/constants/routes/authRoutes";

// The link that hands the code from Google to the desktop app. It carries nothing else
export function buildDesktopSignInLink(code) {
  return `${DESKTOP_SIGN_IN_LINK}?${new URLSearchParams({ code })}`;
}

// The code in such a link, or null when it is another link
export function readDesktopSignInLink(link) {
  const [address, search] = link.split("?");
  return address === DESKTOP_SIGN_IN_LINK ? new URLSearchParams(search).get("code") : null;
}
