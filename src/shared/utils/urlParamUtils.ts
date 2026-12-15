/** Read a URL param: trimmed, falling back to `defaultValue` when empty or not in `allowed`. */
export function parseUrlParam<T extends string>(
  raw: string | null,
  defaultValue: T,
  allowed?: readonly T[],
): T {
  const value = raw?.trim() ?? "";
  if (!value) return defaultValue;
  if (allowed && !(allowed as readonly string[]).includes(value)) return defaultValue;
  return value as T;
}

/** Copy of `params` with `name` set, or removed when `value` is empty or the default. */
export function withUrlParam(
  params: URLSearchParams,
  name: string,
  value: string,
  defaultValue: string,
): URLSearchParams {
  const next = new URLSearchParams(params);
  if (!value || value === defaultValue) {
    next.delete(name);
  } else {
    next.set(name, value);
  }
  return next;
}

/** Copy of `params` with several values set at once; empty values are removed. One write, so none is lost. */
export function withUrlParams(params: URLSearchParams, values: Record<string, string>): URLSearchParams {
  return Object.entries(values).reduce((next, [name, value]) => withUrlParam(next, name, value, ""), params);
}
