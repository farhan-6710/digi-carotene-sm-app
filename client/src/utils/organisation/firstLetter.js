// The first letter or number of a name, for an organisation without a logo. Empty when the name has none
export function getFirstLetter(name) {
  return name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? "";
}
