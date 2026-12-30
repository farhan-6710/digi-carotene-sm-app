const GROUP_SIZE = 200;

// The ids of a query go into its address, so a long list goes in groups
export function toGroups(ids) {
  const groups = [];
  for (let from = 0; from < ids.length; from += GROUP_SIZE) groups.push(ids.slice(from, from + GROUP_SIZE));
  return groups;
}
