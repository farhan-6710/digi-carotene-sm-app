const EXACT_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

// True for an exact time as JavaScript writes it, such as "2026-12-31T18:30:00.000Z"
export const isExactTime = (value) => EXACT_TIME_PATTERN.test(value) && !Number.isNaN(Date.parse(value));
