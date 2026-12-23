import { routePath } from "@/utils/layout/routePath";

function navItemMatches(activePath, itemPath) {
  return activePath === itemPath || activePath.startsWith(`${itemPath}/`);
}

export function resolveActiveNavPath(activePath, navItems) {
  const matches = navItems.filter((item) =>
    navItemMatches(activePath, routePath(item.to)),
  );

  if (matches.length === 0) {
    return null;
  }

  const bestMatch = matches.reduce((longest, item) =>
    routePath(item.to).length >= routePath(longest.to).length ? item : longest,
  );

  return routePath(bestMatch.to);
}
