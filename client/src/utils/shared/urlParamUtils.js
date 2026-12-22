/** Read a URL param: trimmed, falling back to `defaultValue` when empty or not in `allowed`. */
export function parseUrlParam(raw, defaultValue, allowed) {
  const value = raw?.trim() ?? "";
  if (!value) return defaultValue;
  if (allowed && !allowed.includes(value)) return defaultValue;
  return value;
}

/** Copy of `params` with `name` set, or removed when `value` is empty or the default. */
export function withUrlParam(params, name, value, defaultValue) {
  const next = new URLSearchParams(params);
  if (!value || value === defaultValue) {
    next.delete(name);
  } else {
    next.set(name, value);
  }
  return next;
}

/** Copy of `params` with several values set at once; empty values are removed. One write, so none is lost. */
export function withUrlParams(params, values) {
  return Object.entries(values).reduce((next, [name, value]) => withUrlParam(next, name, value, ""), params);
}
