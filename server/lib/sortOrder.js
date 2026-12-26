// For the lists that people put in order themselves: the row with the lowest sort_order comes first.
// list: what all rows of one list have in common, such as { type: "city" }

const LIST_CHANGED = { status: 409, error: "This list has changed. Reload the page and try again." };
const NOT_ALLOWED = { status: 404, error: "This list was not found, or you don't have permission to change it." };

// The sort_order of a new row: after the last one
export async function getNextPlace(supabase, table, list) {
  const { data: rows } = await supabase.from(table).select("sort_order").match(list).throwOnError();
  return Math.max(0, ...rows.map((row) => row.sort_order)) + 1;
}

// Save the new order. ids: the id of every row of the list, in its new place. Answers null, or why it can't be saved
export async function saveOrder(supabase, table, list, ids) {
  const { data: rows } = await supabase.from(table).select("id, sort_order").match(list).throwOnError();
  if (rows.length !== ids.length || !rows.every((row) => ids.includes(row.id))) return LIST_CHANGED;

  // Save only the rows that got another place
  const moved = rows.filter((row) => row.sort_order !== ids.indexOf(row.id) + 1);
  const answers = await Promise.all(
    moved.map(({ id }) =>
      supabase
        .from(table)
        .update({ sort_order: ids.indexOf(id) + 1 })
        .eq("id", id)
        .select("id")
        .throwOnError(),
    ),
  );
  return answers.some(({ data }) => !data.length) ? NOT_ALLOWED : null;
}
