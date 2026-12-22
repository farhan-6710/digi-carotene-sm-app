import { describe, expect, test } from "vitest";

import { canDeleteAttachment, fileKind, formatFileSize, groupByComment } from "@/utils/tasks/attachmentFiles";

const file = (id, comment_id) => ({
  id, task_id: "t", comment_id, storage_path: "p", file_name: "a", mime_type: null, size_bytes: 1,
  uploaded_by: "m1", created_at: "2026-01-01", uploader: null,
});

describe("attachmentFiles", () => {
  test("formats sizes", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(25 * 1024 * 1024)).toBe("25 MB");
  });

  test("maps mime type to kind, falling back to the extension for pdf", () => {
    expect(fileKind("image/png", "a.png")).toBe("image");
    expect(fileKind("video/mp4", "a.mp4")).toBe("video");
    expect(fileKind("application/pdf", "a.pdf")).toBe("pdf");
    expect(fileKind("", "Brief.PDF")).toBe("pdf");
    expect(fileKind("application/zip", "a.zip")).toBe("file");
  });

  test("uploader or manager may delete", () => {
    expect(canDeleteAttachment({ uploaded_by: "m1" }, { teamMemberId: "m1", isManager: false })).toBe(true);
    expect(canDeleteAttachment({ uploaded_by: "m1" }, { teamMemberId: "m2", isManager: false })).toBe(false);
    expect(canDeleteAttachment({ uploaded_by: "m1" }, { teamMemberId: "m2", isManager: true })).toBe(true);
    expect(canDeleteAttachment({ uploaded_by: null }, { teamMemberId: null, isManager: false })).toBe(false);
  });

  test("groups by comment and skips task-level files", () => {
    const groups = groupByComment([file("a", "c1"), file("b", null), file("c", "c1")]);
    expect(Object.keys(groups)).toEqual(["c1"]);
    expect(groups.c1.map((f) => f.id)).toEqual(["a", "c"]);
  });
});
