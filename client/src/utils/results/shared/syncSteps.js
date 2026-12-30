// While an account is connected or refetched, the server sends one line per step: { completed, total, label }.
// The last line is { result } or { error }. Empty lines only keep the connection open

function readLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null; // the connection broke in the middle of a line
  }
}

const isFilled = (line) => line.trim() !== "";

// The newest step in the text so far. The part after the last line break may still be on its way
export function readLatestStep(text) {
  const lines = text.slice(0, text.lastIndexOf("\n") + 1).split("\n").filter(isFilled);
  const step = lines.map(readLine).findLast((line) => line?.label);
  return step ?? null;
}

// The last line of a finished reply, or null when there is none
export function readLastLine(text) {
  const line = (text ?? "").split("\n").findLast(isFilled);
  return line ? readLine(line) : null;
}

export function percentFromStep({ completed, total }) {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

// True when the user cancelled
export function isAbortError(error) {
  return error instanceof DOMException && error.name === "AbortError";
}
