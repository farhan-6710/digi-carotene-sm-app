import { beforeEach, describe, expect, test, vi } from "vitest";

import { catchMessages } from "./catchMessages";
import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, TASK, CLIENT, FILE] = ["a1", "b1", "c1", "e1"].map(id);
const FILES = "/rest/v1/dc_task_files";
const LEFTOVERS = "/rest/v1/rpc/dc_leftover_task_files";
const OBJECT = `/storage/v1/object/task-files/${ORGANISATION_ID}/${FILE}`;
const SIGN = `/storage/v1/object/sign/task-files/${ORGANISATION_ID}/${FILE}`;
const REMOVE = "DELETE /storage/v1/object/task-files";
const ADDRESS = `/tasks/${TASK}/files`;
const MB = 1024 * 1024;
const PICTURE = { fileName: "Banner für Asha.PNG", type: "application/octet-stream", body: Buffer.from("picture") };
const ROW = { id: FILE, file_name: PICTURE.fileName };
const STORAGE_DOWN = [500, { statusCode: "500", error: "Internal", message: "raw storage text" }];

const token = await makeToken();
const signedInAs = ({ team_member_id = null, client_id = null }) => ({
  "/rest/v1/dc_profiles": [200, { team_member_id, client_id, clients: { is_active: true } }],
  "/rest/v1/dc_tasks": [200, { id: TASK }],
  [`HEAD ${FILES}`]: [200, null, { "content-range": "*/0" }],
  [`POST ${FILES}`]: [201, ROW],
  [`DELETE ${FILES}`]: [200, [{ id: FILE }]],
  [`POST ${OBJECT}`]: [200, { Id: FILE, Key: "x" }],
});
const TEAM = signedInAs({ team_member_id: ME });
const find = (calls, start) => calls.filter(({ method, path }) => `${method} ${path}`.startsWith(start));
const add = (file = {}) => send("POST", ADDRESS, { token, ...PICTURE, ...file });

let readMessages;
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  readMessages = catchMessages();
});

test("the files of a task come newest first, with the limits for a new one", async () => {
  const calls = fakeSupabase({ [FILES]: [200, [ROW]] });
  const answer = (await send("GET", ADDRESS, { token })).json();
  expect(answer.files).toEqual([ROW]);
  expect(answer.limits).toMatchObject({ max_bytes: 10 * MB, max_files: 20 });
  expect(answer.limits.endings).toContain("pdf");
  const query = new URL(calls[0].path, "http://supabase").searchParams;
  expect([query.get("task_id"), query.get("order")]).toEqual([`eq.${TASK}`, "created_at.desc,id.asc"]);
});

describe("adding a file", () => {
  test("saves the row, then the file under the organisation and the id of the row", async () => {
    const calls = fakeSupabase(TEAM);
    const answer = await add();
    expect([answer.statusCode, answer.json()]).toEqual([201, ROW]);
    expect(find(calls, `POST ${FILES}`)[0].body).toEqual({
      task_id: TASK, file_name: PICTURE.fileName, size_bytes: 7, author_team_member_id: ME, author_client_id: null,
    });
    const [upload] = find(calls, `POST ${OBJECT}`);
    expect(Buffer.from(upload.body).toString()).toBe("picture");
    expect(upload.headers.get("authorization")).toBe(`Bearer ${token}`);
    expect(upload.headers.get("x-upsert")).toBe("false");
    expect(await readMessages()).toEqual([[ORGANISATION_ID, "tasks-changed"]]);
  });

  test("takes the type from the name, never from the browser", async () => {
    const calls = fakeSupabase(TEAM);
    await add({ type: "text/html" });
    expect(find(calls, `POST ${OBJECT}`)[0].headers.get("content-type")).toBe("image/png");
  });

  test("saves a client as the client, and refuses a login that is neither", async () => {
    const calls = fakeSupabase(signedInAs({ client_id: CLIENT }));
    expect((await add()).statusCode).toBe(201);
    expect(find(calls, `POST ${FILES}`)[0].body).toMatchObject({ author_team_member_id: null, author_client_id: CLIENT });
    fakeSupabase(signedInAs({}));
    expect((await add()).statusCode).toBe(403);
  });

  test.each(["page.html", "drawing.svg", "run.exe", "script.js", "photo.png.html", "noending", "constructor", "a.__proto__"])(
    "refuses %s, and saves nothing", async (fileName) => {
      const calls = fakeSupabase(TEAM);
      const answer = await add({ fileName });
      expect(answer.statusCode).toBe(400);
      expect(answer.json().error).toMatch(/^This type of file is not allowed/);
      expect(calls).toHaveLength(0);
    });

  test("refuses a file without a name, with a very long one, and an empty one", async () => {
    const calls = fakeSupabase(TEAM);
    for (const file of [{ fileName: undefined }, { fileName: `${"a".repeat(200)}.png` }, { body: undefined }, { body: Buffer.alloc(0) }]) {
      expect((await add(file)).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("takes 10 MB and not one byte more", async () => {
    const calls = fakeSupabase(TEAM);
    expect((await add({ body: Buffer.alloc(10 * MB) })).statusCode).toBe(201);
    calls.length = 0;
    const answer = await add({ body: Buffer.alloc(10 * MB + 1) });
    expect([answer.statusCode, answer.json()]).toEqual([413, { error: "The file can be at most 10 MB." }]);
    expect(calls).toHaveLength(0);
  });

  test("stops at 20 files", async () => {
    const calls = fakeSupabase({ ...TEAM, [`HEAD ${FILES}`]: [200, null, { "content-range": "*/20" }] });
    const answer = await add();
    expect([answer.statusCode, answer.json()]).toEqual([400, { error: "A task can have at most 20 files." }]);
    expect(find(calls, "POST")).toHaveLength(0);
  });

  test("is a 404 for a task that the person may not see", async () => {
    const calls = fakeSupabase({ ...TEAM, "/rest/v1/dc_tasks": [200, []] });
    expect((await add()).statusCode).toBe(404);
    expect(find(calls, "POST")).toHaveLength(0);
  });

  test("takes the row away again when storage fails, and does not show why", async () => {
    const calls = fakeSupabase({ ...TEAM, [`POST ${OBJECT}`]: STORAGE_DOWN });
    const answer = await add();
    expect([answer.statusCode, answer.json()]).toEqual([502, { error: "The file could not be saved. Try again." }]);
    expect(find(calls, `DELETE ${FILES}?id=eq.${FILE}`)).toHaveLength(1);
    expect(await readMessages()).toEqual([]);
  });

  test("takes only 5 files at the same time, and more once those are saved", async () => {
    fakeSupabase(TEAM);
    // Storage does not answer before we say so
    const answer = globalThis.fetch;
    const storage = Promise.withResolvers();
    let waiting = 0;
    vi.stubGlobal("fetch", async (input, options) => {
      if (String(input).includes("/storage/")) {
        waiting += 1;
        await storage.promise;
      }
      return answer(input, options);
    });

    const first = Array.from({ length: 5 }, () => add());
    await vi.waitFor(() => expect(waiting).toBe(5));
    expect((await add()).statusCode).toBe(503);
    storage.resolve();
    expect((await Promise.all(first)).map((saved) => saved.statusCode)).toEqual([201, 201, 201, 201, 201]);
    expect((await add()).statusCode).toBe(201);
  });
});

describe("the links to a file", () => {
  test("work for ten minutes, one to look at it and one to download it", async () => {
    const calls = fakeSupabase({ [FILES]: [200, ROW], [SIGN]: [200, { signedURL: `/object/sign/x?token=t` }] });
    const links = (await send("GET", `/task-files/${FILE}/links`, { token })).json();
    expect(find(calls, `POST ${SIGN}`).map((call) => call.body.expiresIn)).toEqual([600, 600]);
    expect(links.view_url).not.toContain("download");
    expect(new URL(links.download_url).searchParams.get("download")).toBe(PICTURE.fileName);
  });

  test("are a 404 for a file that the person may not read", async () => {
    const calls = fakeSupabase({ [FILES]: [200, []] });
    expect((await send("GET", `/task-files/${FILE}/links`, { token })).statusCode).toBe(404);
    expect(find(calls, "POST")).toHaveLength(0);
  });

  test("a refusal of storage never signs the person out", async () => {
    fakeSupabase({ [FILES]: [200, ROW], [SIGN]: [401, { statusCode: "401", message: "raw" }] });
    const answer = await send("GET", `/task-files/${FILE}/links`, { token });
    expect([answer.statusCode, answer.json()]).toEqual([502, { error: "The file could not be opened. Try again." }]);
  });
});

describe("deleting", () => {
  const PATHS = [`${ORGANISATION_ID}/${FILE}`];
  const waitForRemoval = (calls) => vi.waitFor(() => expect(find(calls, REMOVE).map((call) => call.body)).toEqual([{ prefixes: PATHS }]));

  test("a file takes its row away, then the file in storage", async () => {
    const calls = fakeSupabase({ ...TEAM, [LEFTOVERS]: [200, PATHS] });
    expect((await send("DELETE", `/task-files/${FILE}`, { token })).json()).toEqual({ success: true });
    await waitForRemoval(calls);
    expect(await readMessages()).toEqual([[ORGANISATION_ID, "tasks-changed"]]);
  });

  test("is a 404 when nothing was deleted, and then storage is not touched", async () => {
    const calls = fakeSupabase({ [FILES]: [200, []] });
    expect((await send("DELETE", `/task-files/${FILE}`, { token })).statusCode).toBe(404);
    expect(calls).toHaveLength(1);
  });

  test.each([
    [`/tasks/${TASK}`], ["/tasks", { ids: [TASK] }], [`/projects/sm/${TASK}`], [`/projects/dev/${TASK}`], [`/projects/other/${TASK}`],
  ])("%s takes the files of its tasks with it", async (address, body) => {
    const calls = fakeSupabase({ [LEFTOVERS]: [200, PATHS], "/rest/v1": [200, [{ id: TASK }]] });
    expect((await send("DELETE", address, { token, body })).statusCode).toBe(200);
    await waitForRemoval(calls);
  });

  test("still works when storage fails, and says so only in the log", async () => {
    fakeSupabase({ ...TEAM, [LEFTOVERS]: [200, PATHS], [REMOVE]: STORAGE_DOWN });
    expect((await send("DELETE", `/task-files/${FILE}`, { token })).statusCode).toBe(200);
    await vi.waitFor(() => expect(console.error).toHaveBeenCalledWith("Deleted files are still in storage: raw storage text"));
  });
});

test("files need a login", async () => {
  for (const [method, address] of [["GET", ADDRESS], ["POST", ADDRESS], ["GET", `/task-files/${FILE}/links`], ["DELETE", `/task-files/${FILE}`]]) {
    expect((await send(method, address)).statusCode).toBe(401);
  }
});
