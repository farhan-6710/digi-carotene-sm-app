// Several lists of options as one, each value once. The last list wins
export function mergeOptionsByValue(...lists) {
  const options = lists.flat().filter((option) => option.value);
  return [...new Map(options.map((option) => [option.value, option])).values()];
}
