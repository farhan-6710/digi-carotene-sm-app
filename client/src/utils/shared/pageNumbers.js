// The page numbers to show: the first, the last and those around the open page, with "ellipsis" for the ones between
export function getPageNumbers(page, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const items = [1];

  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);

  if (start > 2) items.push("ellipsis");
  for (let value = start; value <= end; value += 1) {
    items.push(value);
  }
  if (end < pageCount - 1) items.push("ellipsis");

  items.push(pageCount);
  return items;
}
