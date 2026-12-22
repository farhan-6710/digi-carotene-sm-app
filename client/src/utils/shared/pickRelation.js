/** Supabase embeds a relation as an object or a one-item array; this returns the object or null. */
export function pickRelation(value) {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}
