const PAGE_SIZE = 1000;

// Runs a query until it has every row, because Supabase returns at most 1,000 at a time without saying so.
// The query needs an order that ends with a unique column, such as id
export async function getAllRows(query) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data } = await query.range(from, from + PAGE_SIZE - 1).throwOnError();
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}
