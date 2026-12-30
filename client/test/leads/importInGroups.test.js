import { beforeEach, describe, expect, test, vi } from "vitest";

import { importLeads } from "@/services/leads/leadFilesService";
import { importInGroups, planImport } from "@/utils/leads/importInGroups";

vi.mock("@/services/leads/leadFilesService", () => ({ importLeads: vi.fn() }));

const makeRow = (rowNumber, changes) => ({
  rowNumber,
  raw: [`Lead ${rowNumber}`],
  columns: { name: `Lead ${rowNumber}` },
  errors: [],
  duplicateOf: null,
  ...changes,
});
const makeRows = (count) => Array.from({ length: count }, (_, index) => makeRow(index + 2));
const saveAll = async (rows) => ({ created: rows.length, updated: 0, failed: [] });

beforeEach(() => {
  importLeads.mockReset();
});

describe("planImport", () => {
  const rows = [
    makeRow(2),
    makeRow(3, { duplicateOf: "lead-1" }),
    makeRow(4, { duplicateOf: "file" }),
    makeRow(5, { errors: ["Name is required", "Invalid email"] }),
  ];
  const sent = (mode) => planImport(rows, mode).rowsToSend.map((row) => [row.rowNumber, row.leadId]);

  test("skip leaves out every duplicate", () => {
    expect(sent("skip")).toEqual([[2, null]]);
    expect(planImport(rows, "skip").skipped).toBe(2);
  });

  test("update fills the saved lead, and skips a row that repeats another row of the file", () => {
    expect(sent("update")).toEqual([[2, null], [3, "lead-1"]]);
    expect(planImport(rows, "update").skipped).toBe(1);
  });

  test("create adds duplicates as new leads", () => {
    expect(sent("create")).toEqual([[2, null], [3, null], [4, null]]);
  });

  test("a row with errors is never sent", () => {
    expect(planImport(rows, "create").failed).toEqual([
      { rowNumber: 5, raw: ["Lead 5"], error: "Name is required; Invalid email" },
    ]);
  });
});

describe("importInGroups", () => {
  test("sends 200 rows at a time and adds up the answers", async () => {
    importLeads.mockImplementation(saveAll);
    const onProgress = vi.fn();
    const summary = await importInGroups(makeRows(450), "skip", onProgress);

    expect(importLeads.mock.calls.map(([rows]) => rows.length)).toEqual([200, 200, 50]);
    expect(onProgress.mock.calls.flat()).toEqual([0, 200, 400, 450]);
    expect(summary).toEqual({ created: 450, updated: 0, skipped: 0, failed: [], problem: null });
  });

  test("a row that the server refused keeps its place in the file and the reason", async () => {
    importLeads.mockResolvedValue({ created: 1, updated: 0, failed: [{ row_number: 3, error: "Bad phone" }] });
    const summary = await importInGroups(makeRows(2), "skip", vi.fn());

    expect(summary.failed).toEqual([{ rowNumber: 3, raw: ["Lead 3"], error: "Bad phone" }]);
  });

  test("a lost connection keeps what was saved, never sends a group twice and names the other rows", async () => {
    importLeads.mockImplementationOnce(saveAll).mockRejectedValueOnce(new Error("No connection."));
    const summary = await importInGroups(makeRows(450), "skip", vi.fn());

    expect(importLeads).toHaveBeenCalledTimes(2);
    expect(summary.created).toBe(200);
    expect(summary.problem).toBe("No connection.");
    expect(summary.failed).toHaveLength(250);
    expect(summary.failed[0]).toMatchObject({ rowNumber: 202, error: expect.stringContaining("may be saved") });
    expect(summary.failed[249]).toMatchObject({ rowNumber: 451, error: expect.stringContaining("Not imported") });
  });

  test("a clear no from the server says that the rows were not imported", async () => {
    importLeads.mockRejectedValue(Object.assign(new Error("Only admins."), { status: 403 }));
    const summary = await importInGroups(makeRows(1), "skip", vi.fn());

    expect(summary.failed[0].error).toBe("Not imported: Only admins.");
  });
});
