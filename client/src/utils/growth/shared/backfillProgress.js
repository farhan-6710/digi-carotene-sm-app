export function assertBackfillNotAborted(signal) {
  if (signal?.aborted) {
    throw new DOMException("Refetch cancelled.", "AbortError");
  }
}

export function reportBackfillProgress(options, progress) {
  options?.onProgress?.(progress);
}

export function percentFromProgress(progress) {
  if (progress.total <= 0) return 0;
  return Math.min(100, Math.round((progress.completed / progress.total) * 100));
}

export function isAbortError(error) {
  return error instanceof DOMException && error.name === "AbortError";
}
