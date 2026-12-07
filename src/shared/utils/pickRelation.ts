/** Supabase embeds a relation as an object or a one-item array; this returns the object or null. */
export function pickRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}
