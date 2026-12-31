import { describe, expect, test } from "vitest";

import { findFilesProblem, formatFileSize, getPreviewKind } from "@/utils/tasks/taskFiles";

const MB = 1024 * 1024;
const LIMITS = { max_bytes: 10 * MB, max_files: 20, endings: ["png", "pdf"] };
const file = (name, size = 100) => ({ name, size });

test("a size is short and never 0", () => {
  expect([10, 340 * 1024, 2.44 * MB, 10 * MB].map(formatFileSize)).toEqual(["1 KB", "340 KB", "2.4 MB", "10 MB"]);
});

test("pictures and PDFs can be shown, everything else is only downloaded", () => {
  expect(["a.PNG", "a.b.jpeg", "a.pdf", "a.docx", "a.heic", "a.pdf.zip", "png.txt"].map(getPreviewKind))
    .toEqual(["image", "image", "pdf", null, null, null, null]);
});

describe("before an upload", () => {
  test("files within the limits are fine, also exactly at them", () => {
    expect(findFilesProblem([file("A.PNG", 10 * MB), file("b.pdf")], LIMITS, 18)).toBeNull();
  });

  test("the first problem is said, with the name of the file", () => {
    expect(findFilesProblem([file("a.png"), file("b.pdf")], LIMITS, 19)).toBe("A task can have at most 20 files.");
    expect(findFilesProblem([file("a.png"), file("b.html")], LIMITS, 0)).toBe("b.html: this type of file is not allowed.");
    expect(findFilesProblem([file("big.pdf", 10 * MB + 1)], LIMITS, 0)).toBe("big.pdf is too large. A file can be at most 10 MB.");
  });
});
