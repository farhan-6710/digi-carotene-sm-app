const KB = 1024;
const MB = KB * KB;

// "340 KB" or "2.4 MB"
export function formatFileSize(bytes) {
  if (bytes < MB) return `${Math.max(1, Math.round(bytes / KB))} KB`;
  return `${Number((bytes / MB).toFixed(1))} MB`;
}

const getEnding = (fileName) => fileName.split(".").at(-1).toLowerCase();

// How the browser can show a file: "image", "pdf", or null when it can only be downloaded
export function getPreviewKind(fileName) {
  const ending = getEnding(fileName);
  if (ending === "pdf") return "pdf";
  return ["jpg", "jpeg", "png", "gif", "webp"].includes(ending) ? "image" : null;
}

// Why these files can't be added, or null when they can. The server checks each one again, but says it only after the
// upload. limits: { max_bytes, max_files, endings }, from the server. savedCount: how many files the task has
export function findFilesProblem(files, limits, savedCount) {
  if (savedCount + files.length > limits.max_files) return `A task can have at most ${limits.max_files} files.`;
  const wrongType = files.find((file) => !limits.endings.includes(getEnding(file.name)));
  if (wrongType) return `${wrongType.name}: this type of file is not allowed.`;
  const tooLarge = files.find((file) => file.size > limits.max_bytes);
  if (tooLarge) return `${tooLarge.name} is too large. A file can be at most ${formatFileSize(limits.max_bytes)}.`;
  return null;
}
