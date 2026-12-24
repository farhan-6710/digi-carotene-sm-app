import { beforeEach, describe, expect, test, vi } from "vitest";

import { buildStoragePath } from "../controllers/taskUploadController";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, OTHER, TASK, COMMENT, FILE] = ["a1", "a2", "b1", "c1", "f1"].map(id);
const FILES = "/rest/v1/dc_task_attachments";
const COMMENTS = "/rest/v1/dc_task_comments";
const PROFILES = "/rest/v1/dc_profiles";
const TASKS = "/rest/v1/dc_tasks";
const UPLOAD = "/storage/v1/object/upload/sign/task-attachments/";
const LINK = "/storage/v1/object/sign/task-attachments/";
const MAX_BYTES = 50 * 1024 * 1024;

const PATH = `${TASK}/${FILE}-plan.pdf`;
const ROW = { storage_path: PATH, file_name: "plan.pdf", mime_type: "application/pdf", size_bytes: 10 };
const TEAM = {
  [PROFILES]: [200, { team_member_id: ME }],
  [TASKS]: [200, { id: TASK }],
  [UPLOAD]: [200, { url: "/object/upload/sign/x?token=once" }],
  [FILES]: [201, null],
};
const CLIENT = { ...TEAM, [PROFILES]: [200, { team_member_id: null }] };

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const find = (calls, start) => calls.find((call) => call.path.startsWith(start));
const askLink = (body) => send("POST", `/tasks/${TASK}/upload-link`, { token, body });
const addFile = (body) => send("POST", `/tasks/${TASK}/attachments`, { token, body });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("an upload link", () => {
  test("is for a path that the server makes: the task, a unique id and a safe name", async () => {
    const calls = fakeSupabase(TEAM);
    const answer = await askLink({ file_name: "Mein Büro/../plan (1).pdf", size_bytes: 10, storage_path: "other/x" });
    expect(answer.statusCode).toBe(201);
    const { url, storage_path } = answer.json();
    expect(url).toBe("https://supabase.test/storage/v1/object/upload/sign/x?token=once");
    expect(storage_path).toMatch(new RegExp(`^${TASK}/[0-9a-f-]{36}-Mein_B_ro_.._plan_1_.pdf$`));
    expect(find(calls, UPLOAD).path).toBe(UPLOAD + storage_path);
  });

  test("storage path starts with the task id and has a safe name", () => {
    expect(buildStoragePath("t1", "My file (1).png", "u1")).toBe("t1/u1-My_file_1_.png");
    expect(buildStoragePath("t1", "", "u1")).toBe("t1/u1-file");
    expect(buildStoragePath("t1", "योजना.pdf", "u1")).toBe("t1/u1-_.pdf");
    expect(buildStoragePath("t1", `${"a".repeat(300)}.png`, "u1")).toBe(`t1/u1-${"a".repeat(96)}.png`);
  });

  test("refuses files over 50 MB and empty files", async () => {
    const calls = fakeSupabase(TEAM);
    const errorFor = async (file_name, size_bytes) => (await askLink({ file_name, size_bytes })).json().error;
    expect(await errorFor("big.mov", 60 * 1024 * 1024)).toBe('"big.mov" is 60 MB. Files can be up to 50 MB.');
    expect(await errorFor("huge.mov", 1.5 * 1024 ** 3)).toBe('"huge.mov" is 1.5 GB. Files can be up to 50 MB.');
    expect(await errorFor("e.txt", 0)).toBe('"e.txt" is empty.');
    expect(await errorFor("ok.png", "10")).toBe("The request is not valid.");
    expect(calls).toHaveLength(0);
    expect((await askLink({ file_name: "ok.png", size_bytes: MAX_BYTES })).statusCode).toBe(201);
    expect((await askLink({ file_name: "over.png", size_bytes: MAX_BYTES + 1 })).statusCode).toBe(400);
  });

  test("is only for the team, and for a task that the member may see", async () => {
    const asClient = fakeSupabase(CLIENT);
    expect((await askLink(ROW)).statusCode).toBe(403);
    expect(find(asClient, UPLOAD)).toBeUndefined();
    const hidden = fakeSupabase({ ...TEAM, [TASKS]: [200, []] });
    expect((await askLink(ROW)).statusCode).toBe(404);
    expect(find(hidden, UPLOAD)).toBeUndefined();
  });
});

describe("adding a file", () => {
  test("saves the member from the login as the one who added it", async () => {
    const calls = fakeSupabase(TEAM);
    expect((await addFile({ ...ROW, uploaded_by: OTHER, task_id: OTHER })).statusCode).toBe(201);
    expect(find(calls, FILES).body).toEqual({ ...ROW, task_id: TASK, comment_id: null, uploaded_by: ME });
  });

  test("keeps a file without a type", async () => {
    const calls = fakeSupabase(TEAM);
    await addFile({ ...ROW, mime_type: "" });
    expect(find(calls, FILES).body.mime_type).toBeNull();
  });

  test("refuses a path that the server did not make for this task", async () => {
    const calls = fakeSupabase(TEAM);
    const badPaths = [
      `${OTHER}/${FILE}-plan.pdf`, `${TASK}/plan.pdf`, `${TASK}/${FILE}-a/b.pdf`, `${TASK}/../${OTHER}/${FILE}-a`, "", undefined,
    ];
    for (const storage_path of badPaths) {
      expect((await addFile({ ...ROW, storage_path })).statusCode, storage_path).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("puts it on a comment, only when that comment is on this task", async () => {
    const calls = fakeSupabase({ ...TEAM, [COMMENTS]: [200, [{ id: COMMENT }]] });
    expect((await addFile({ ...ROW, comment_id: COMMENT })).statusCode).toBe(201);
    expect(params(find(calls, COMMENTS)).get("task_id")).toBe(`eq.${TASK}`);
    expect(find(calls, FILES).body.comment_id).toBe(COMMENT);

    const other = fakeSupabase({ ...TEAM, [COMMENTS]: [200, []] });
    for (const comment_id of [COMMENT, "abc"]) {
      expect((await addFile({ ...ROW, comment_id })).statusCode).toBe(404);
    }
    expect(find(other, FILES)).toBeUndefined();
  });

  test("is refused for a client", async () => {
    const calls = fakeSupabase(CLIENT);
    expect((await addFile(ROW)).statusCode).toBe(403);
    expect(find(calls, FILES)).toBeUndefined();
  });
});

describe("the files of a task", () => {
  test("come oldest first, without deleted ones and without where they are kept", async () => {
    const calls = fakeSupabase({ [FILES]: [200, [{ id: FILE }]] });
    expect((await send("GET", `/tasks/${TASK}/attachments`, { token })).json()).toEqual([{ id: FILE }]);
    const query = params(calls[0]);
    expect(query.get("order")).toBe("created_at.asc,id.asc");
    expect(query.get("deleted_at")).toBe("is.null");
    expect(query.get("select")).not.toContain("storage_path");
  });

  test("open with a link of ten minutes, made by the id of the file", async () => {
    const calls = fakeSupabase({
      [FILES]: [200, [{ storage_path: PATH, file_name: "plan.pdf" }]],
      [LINK]: [200, { signedURL: "/object/sign/x?token=t" }],
    });
    const answer = await send("GET", `/task-attachments/${FILE}/link?path=other/secret.pdf`, { token });
    expect(answer.json()).toEqual({ url: "https://supabase.test/storage/v1/object/sign/x?token=t" });
    expect(find(calls, LINK)).toMatchObject({ path: LINK + PATH, body: { expiresIn: 600 } });
  });

  test("download with a link of one minute, under their own name", async () => {
    const calls = fakeSupabase({
      [FILES]: [200, [{ storage_path: PATH, file_name: "My plan & co.pdf" }]],
      [LINK]: [200, { signedURL: "/object/sign/x?token=t" }],
    });
    const { url } = (await send("GET", `/task-attachments/${FILE}/link?download=true`, { token })).json();
    expect(new URL(url).searchParams.get("download")).toBe("My plan & co.pdf");
    expect(find(calls, LINK).body).toEqual({ expiresIn: 60 });
  });

  test("have no link when they are deleted, hidden or no longer stored", async () => {
    const calls = fakeSupabase({ [FILES]: [200, []] });
    expect((await send("GET", `/task-attachments/${FILE}/link`, { token })).statusCode).toBe(404);
    expect(find(calls, LINK)).toBeUndefined();
    fakeSupabase({ [FILES]: [200, [{ storage_path: PATH, file_name: "a" }]], [LINK]: [400, { message: "Object not found" }] });
    const answer = await send("GET", `/task-attachments/${FILE}/link`, { token });
    expect([answer.statusCode, answer.json()]).toEqual([404, { error: "File not found." }]);
  });
});

describe("deleting a file", () => {
  test("only hides it", async () => {
    const calls = fakeSupabase({ [FILES]: [200, [{ id: FILE }]] });
    expect((await send("DELETE", `/task-attachments/${FILE}`, { token })).json()).toEqual({ success: true });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ method: "PATCH", body: { deleted_at: expect.any(String) } });
  });

  test("is a 404 for someone whom the database does not let delete it", async () => {
    fakeSupabase({ [FILES]: [200, []] });
    expect((await send("DELETE", `/task-attachments/${FILE}`, { token })).statusCode).toBe(404);
  });
});

test("files need a login", async () => {
  const addresses = [
    ["GET", `/tasks/${TASK}/attachments`], ["POST", `/tasks/${TASK}/attachments`], ["POST", `/tasks/${TASK}/upload-link`],
    ["GET", `/task-attachments/${FILE}/link`], ["DELETE", `/task-attachments/${FILE}`],
  ];
  for (const [method, address] of addresses) expect((await send(method, address)).statusCode).toBe(401);
});
