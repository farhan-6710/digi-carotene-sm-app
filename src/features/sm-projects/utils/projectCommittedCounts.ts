import { PROJECT_COMMITTED_COUNT_FIELDS } from "@/features/sm-projects/constants/projectCommittedCounts";
import type {
  ProjectCommittedCounts,
  ProjectFormValues,
} from "@/features/sm-projects/types/projectForm";
import type { Result } from "@/shared/types/result";

/** Blank → 0. Returns an error for anything but a whole number ≥ 0. */
export function parseCommittedCount(
  value: string,
  label: string,
): Result<number> {
  const trimmed = value.trim();
  if (trimmed === "") return { ok: true, value: 0 };
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || parsed < 0 || String(parsed) !== trimmed) {
    return {
      ok: false,
      error: `${label} must be a whole number 0 or greater.`,
    };
  }
  return { ok: true, value: parsed };
}

/** All five counts, or the first error message in field order. */
export function parseProjectCommittedCounts(
  values: Pick<ProjectFormValues, keyof ProjectCommittedCounts>,
): Result<ProjectCommittedCounts> {
  const counts: Partial<ProjectCommittedCounts> = {};
  for (const [field, label] of PROJECT_COMMITTED_COUNT_FIELDS) {
    const parsed = parseCommittedCount(values[field], label);
    if (!parsed.ok) return parsed;
    counts[field] = parsed.value;
  }
  return { ok: true, value: counts as ProjectCommittedCounts };
}
