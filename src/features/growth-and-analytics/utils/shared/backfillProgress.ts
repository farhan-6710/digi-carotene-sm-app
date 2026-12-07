import type { BackfillProgress } from "@/features/growth-and-analytics/types/types";

export type BackfillProgressOptions = {
  onProgress?: (progress: BackfillProgress) => void;
  signal?: AbortSignal;
};

export function assertBackfillNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException("Refetch cancelled.", "AbortError");
  }
}

export function reportBackfillProgress(
  options: BackfillProgressOptions | undefined,
  progress: BackfillProgress,
): void {
  options?.onProgress?.(progress);
}

export function percentFromProgress(progress: BackfillProgress): number {
  if (progress.total <= 0) return 0;
  return Math.min(100, Math.round((progress.completed / progress.total) * 100));
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
