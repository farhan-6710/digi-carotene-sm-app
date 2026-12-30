import { afterEach, beforeEach, expect, test, vi } from "vitest";

const axios = vi.hoisted(() => vi.fn());
vi.mock("axios", () => ({ default: axios }));

import { connectAdAccount, syncAdAccount } from "@/services/results/updateNumbersService";
import { isAbortError } from "@/utils/results/shared/syncSteps";

const STEP = '{"completed":1,"total":2,"label":"Loading"}\n';
let cancel;
let options;

// Answers like the server: the text arrives, then the request ends
const answerWith = (text) =>
  axios.mockImplementation(async (request) => {
    request.onDownloadProgress({ event: { target: { responseText: text } } });
    return { data: request.transformResponse(text) };
  });

beforeEach(() => {
  cancel = new AbortController();
  options = { signal: cancel.signal, onStep: vi.fn() };
});
afterEach(() => vi.clearAllMocks());

test("gives every step, then the result", async () => {
  answerWith(`${STEP}{"result":{"id":"1"}}\n`);
  expect(await connectAdAccount({ platform: "meta_ads" }, options)).toEqual({ id: "1" });
  expect(options.onStep).toHaveBeenCalledWith({ completed: 1, total: 2, label: "Loading" });
  expect(axios.mock.calls[0][0]).toMatchObject({ method: "post", data: { platform: "meta_ads" } });
});

test("an error in the last line is an error with that text", async () => {
  answerWith(`${STEP}{"error":"Too many calls"}\n`);
  await expect(syncAdAccount("7", options)).rejects.toThrow("Too many calls");
  expect(axios.mock.calls[0][0].url).toMatch(/\/results\/ad-accounts\/7\/sync$/);
});

test("a reply without a last line is never a success", async () => {
  answerWith(STEP);
  await expect(syncAdAccount("7", options)).rejects.toThrow("The connection was lost");
});

test("cancelling is not a failure of the connection", async () => {
  axios.mockImplementation(async () => {
    cancel.abort();
    throw new Error("Could not reach the server.");
  });
  expect(isAbortError(await syncAdAccount("7", options).catch((error) => error))).toBe(true);
});
