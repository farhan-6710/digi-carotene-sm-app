const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// True for a day such as "2026-12-31"
export const isDate = (value) => DATE_PATTERN.test(value);
