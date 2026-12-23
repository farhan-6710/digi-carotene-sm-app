import { OLD_ADDRESSES, OLD_ADDRESSES_WITH_TABS } from "@/constants/routes/oldAddresses";

// Four tabs of a campaign were never built. Their links open the campaign
const OLD_CAMPAIGN_TAB = /(\/campaigns\/[^/]+)\/(changes|alerts|structure|settings)$/;

// The page of the tab in the address, without that ?tab=
function openTabPage({ newPath, tabs }, search) {
  const params = new URLSearchParams(search);
  const tabPath = tabs[params.get("tab")];
  params.delete("tab");
  const query = params.toString();
  return `${tabPath ?? newPath}${query ? `?${query}` : ""}`;
}

// The new address of an old one, with its id, filters and #part. Null when it is not an old address
export function findNewAddress({ pathname, search, hash }) {
  const path = pathname.replace(/\/+$/, "").replace(OLD_CAMPAIGN_TAB, "$1");

  const pageWithTabs = OLD_ADDRESSES_WITH_TABS[path];
  if (pageWithTabs) return openTabPage(pageWithTabs, search) + hash;

  const match = OLD_ADDRESSES.find(([oldPath]) => path === oldPath || path.startsWith(`${oldPath}/`));
  if (!match) return null;

  const [oldPath, newPath] = match;
  // "Won leads" is a list with a filter, so it takes nothing over from the old address
  if (newPath.includes("?")) return newPath;
  return newPath + path.slice(oldPath.length) + search + hash;
}
