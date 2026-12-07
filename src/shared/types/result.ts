/** Shared success / error shape for parsers and form builders. */
export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };
