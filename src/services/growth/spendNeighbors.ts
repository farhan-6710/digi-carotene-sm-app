export type SpendRow = { id: string; spend: number };

export type SpendNeighbors = { previousId: string | null; nextId: string | null };

/** Sums spend per id, orders ids by total spend (highest first) and returns the ids around `currentId`. */
export function findSpendNeighbors(rows: SpendRow[], currentId: string): SpendNeighbors {
  const spendById = new Map<string, number>();
  for (const row of rows) {
    const current = spendById.get(row.id) ?? 0;
    spendById.set(row.id, current + Number(row.spend));
  }

  const orderedIds = [...spendById.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  const index = orderedIds.indexOf(currentId);

  return {
    previousId: index > 0 ? orderedIds[index - 1]! : null,
    nextId: index >= 0 && index < orderedIds.length - 1 ? orderedIds[index + 1]! : null,
  };
}
