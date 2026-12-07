/** Minimal Supabase filter chain used by metric date-range helpers. */
export type DateFilterQuery<T> = {
  gte: (column: string, value: string) => T;
  lte: (column: string, value: string) => T;
};
