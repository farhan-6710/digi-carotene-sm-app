/** Groups become their sub-links (with the group icon); plain items stay as-is. */
export function flattenSidebarLinks(nav) {
  return nav.flatMap((item) =>
    item.children && item.children.length > 0
      ? item.children.map((child) => ({
          label: child.label,
          to: child.to,
          icon: item.icon,
        }))
      : [{ label: item.label, to: item.to, icon: item.icon }],
  );
}

/** Case-insensitive label match; an empty query returns every entry. */
export function filterSidebarLinks(entries, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return entries;
  }

  return entries.filter((item) =>
    item.label.toLowerCase().includes(normalized),
  );
}
