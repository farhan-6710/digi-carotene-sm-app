import { DEFAULT_POST_TIME, POST_AVAILABLE_TIMES } from "@/features/posts-management/constants/postSchedule";

const findTimeIndex = (time: string) =>
  POST_AVAILABLE_TIMES.findIndex((option) => option.toLowerCase() === time.toLowerCase());

/** The listed time with its canonical spelling, the default for blank, or the trimmed input. */
export function normalizePostTime(time: string): string {
  const trimmed = time.trim();
  if (!trimmed) {
    return DEFAULT_POST_TIME;
  }

  const match = POST_AVAILABLE_TIMES.find(
    (option) => option.toLowerCase() === trimmed.toLowerCase(),
  );

  return match ?? trimmed;
}

export function isValidPostTime(time: string): boolean {
  return findTimeIndex(time.trim()) !== -1;
}

/** Order by the time list; unknown times fall back to a natural text sort. */
export function comparePostTimes(a: string, b: string): number {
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
