// The page of a list that the address asks for with ?page=, where the first one is 0.
// Supabase answers a page past the end with an error, so that gives the last page. first and last are for .range()
export function getPage(askedPage, total, pageSize) {
  const page_count = Math.max(1, Math.ceil(total / pageSize));
  const asked = Math.max(0, Math.floor(Number(askedPage)) || 0);
  const page = Math.min(asked, page_count - 1);
  return { page, page_count, first: page * pageSize, last: (page + 1) * pageSize - 1 };
}
