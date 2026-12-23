import { DEFAULT_POST_TIME, POST_AVAILABLE_TIMES } from "@/constants/posts/postSchedule";

const TIME_PATTERN = /^(0?[1-9]|1[0-2]):[0-5]\d (AM|PM)$/i;

const findTimeIndex = (time) =>
  POST_AVAILABLE_TIMES.findIndex((option) => option.toLowerCase() === time.toLowerCase());

// The listed time with its canonical spelling, the default for blank, or the trimmed input.
export function normalizePostTime(time) {
  const trimmed = time.trim();
  if (!trimmed) {
    return DEFAULT_POST_TIME;
  }

  const match = POST_AVAILABLE_TIMES.find(
    (option) => option.toLowerCase() === trimmed.toLowerCase(),
  );

  return match ?? trimmed;
}

// True for every real time, not only the listed ones: a post that went out at 6:07 PM has that time
export const isValidPostTime = (time) => TIME_PATTERN.test(time.trim());

// Order by the time list; unknown times fall back to a natural text sort.
export function comparePostTimes(a, b) {
  const normalizedA = normalizePostTime(a);
  const normalizedB = normalizePostTime(b);
  const indexA = findTimeIndex(normalizedA);
  const indexB = findTimeIndex(normalizedB);

  if (indexA !== -1 && indexB !== -1) {
    return indexA - indexB;
  }

  return normalizedA.localeCompare(normalizedB, undefined, {
    numeric: true,
    sensitivity: "base",
  });
}
