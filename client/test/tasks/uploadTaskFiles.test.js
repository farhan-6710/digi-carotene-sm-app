import axios from "axios";
import { beforeEach, expect, test, vi } from "vitest";

const calls = [];
const showToast = vi.fn();
vi.mock("@/utils/shared/showToast", () => ({ showToast: (...args) => showToast(...args) }));
vi.mock("@/services/auth/authService", () => ({ refreshSession: vi.fn() }));
vi.mock("@/lib/session", () => ({
  getSession: () => ({ access_token: "my-login", expires_at: Date.now() + 3_600_000 }),
  clearSession: vi.fn(),
  saveSession: vi.fn(),
}));

const STORAGE = "https://supabase.test/upload?token=once";
let answers;

// Answers every request here, so nothing reaches a server
axios.defaults.adapter = async (config) => {
  const isStorage = config.url === STORAGE;
  const step = isStorage ? "storage" : config.url.split("/").at(-1);
  const data = isStorage ? config.data : JSON.parse(config.data);
  calls.push({ step, data, login: config.headers.Authorization });
  const status = answers[step]?.(data) ?? 200;
  const response = { status, config, headers: {}, data: status < 300 ? { url: STORAGE, storage_path: "t1/x" } : { error: "Refused." } };
  if (status < 300) return response;
  throw new axios.AxiosError("Failed", undefined, config, {}, response);
};
await import("@/lib/axios");
const { uploadTaskFiles } = await import("@/utils/tasks/uploadTaskFiles");

const file = (name, type = "text/plain") => new File(["hello"], name, { type });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  calls.length = 0;
  answers = {};
  showToast.mockClear();
});

test("a file goes straight to the storage with its type and without the login, then onto the task", async () => {
  expect(await uploadTaskFiles({ taskId: "t1", commentId: "c1", files: [file("My plan.pdf", "application/pdf")] })).toBe(1);
  expect(calls.map((call) => call.step)).toEqual(["upload-link", "storage", "attachments"]);
  expect(calls.map((call) => call.login)).toEqual(["Bearer my-login", undefined, "Bearer my-login"]);
  expect(calls[0].data).toEqual({ file_name: "My plan.pdf", size_bytes: 5 });
  expect(calls[1].data.get("")).toMatchObject({ name: "My plan.pdf", type: "application/pdf" });
  expect(calls[2].data).toEqual({
    file_name: "My plan.pdf", size_bytes: 5, storage_path: "t1/x", mime_type: "application/pdf", comment_id: "c1",
  });
});

test("files go one after another, and one that fails has its own message and does not stop the rest", async () => {
  answers["upload-link"] = ({ file_name }) => (file_name === "a.txt" ? 400 : 200);
  answers.storage = (form) => (form.get("").name === "b.txt" ? 500 : 200);
  expect(await uploadTaskFiles({ taskId: "t1", files: [file("a.txt"), file("b.txt"), file("c.txt")] })).toBe(1);
  expect(calls.map((call) => call.step)).toEqual([
    "upload-link", "upload-link", "storage", "upload-link", "storage", "attachments",
  ]);
  expect(showToast.mock.calls).toEqual([["error", "Refused."], ["error", 'Could not upload "b.txt".']]);
});
