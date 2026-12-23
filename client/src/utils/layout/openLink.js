// Whether the open page belongs to this link of the sidebar or the phone bar
export function isLinkOpen({ to, area = to }, pathname) {
  return pathname === area || pathname.startsWith(`${area}/`);
}
