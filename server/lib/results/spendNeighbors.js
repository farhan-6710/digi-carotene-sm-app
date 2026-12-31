import { getAllRows } from "../getAllRows";

// Orders the ids by their total spend, highest first, and gives the ones around `currentId`.
// Equal totals are ordered by id, so going to the next one never skips or repeats
export function findSpendNeighbors(rows, currentId) {
  const spendById = new Map();
  for (const { id, spend } of rows) spendById.set(id, (spendById.get(id) ?? 0) + Number(spend));

  const orderedIds = [...spendById.entries()]
    .sort(([idA, spendA], [idB, spendB]) => spendB - spendA || (idA < idB ? -1 : 1))
    .map(([id]) => id);

  const index = orderedIds.indexOf(currentId);
  if (index === -1) return { previous_id: null, next_id: null };
  return { previous_id: orderedIds[index - 1] ?? null, next_id: orderedIds[index + 1] ?? null };
}

// The campaign, ad set or ad just above and below this one, by what it spent on all stored days
export async function getSpendNeighbors(supabase, { table, idColumn, id, filters }) {
  const query = supabase.from(table).select(`id:${idColumn}, spend`).match(filters).order("id");
  return findSpendNeighbors(await getAllRows(query), id);
}
