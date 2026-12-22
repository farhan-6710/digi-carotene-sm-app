export function mergeOptionsByValue(
  ...groups
) {
  const map = new Map();

  for (const group of groups) {
    for (const option of group) {
      if (option.value) {
        map.set(option.value, option);
      }
    }
  }

  return [...map.values()];
}
