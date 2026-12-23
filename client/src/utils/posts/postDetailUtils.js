// Saved link for each selected platform that has one.
export function listPostLinks(platforms, links) {
  return platforms.flatMap((platform) => {
    const href = links[platform.toLowerCase()]?.trim();
    return href ? [{ platform, href }] : [];
  });
}
