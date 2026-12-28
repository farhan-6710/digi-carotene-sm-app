import { BRAND } from "@/constants/shared/brand";

// The small line under "Digi Carotene" in the sidebar: the organisation the person is in. Digi Carotene itself would stand
// there twice, so it gets the name of the portal, as does a profile without an organisation
export function getSidebarSmallText(organisationName, portalName) {
  if (!organisationName || organisationName === BRAND.name) return portalName;
  return organisationName;
}
