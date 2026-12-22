const NETWORKS = ["instagram", "facebook", "linkedin", "youtube"];

// The social links of a client: for each network the first link that is filled in on their projects
export function mergeProjectSocials(projects) {
  const links = {};
  for (const network of NETWORKS) {
    const urls = projects.map((project) => project.socials?.[network]?.trim());
    links[network] = urls.find(Boolean);
  }
  return links;
}
