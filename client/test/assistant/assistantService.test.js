import { afterEach, beforeEach, expect, test, vi } from "vitest";

const axios = vi.hoisted(() => vi.fn());
vi.mock("axios", () => ({ default: axios }));

import { askAssistant } from "@/services/assistant/assistantService";

const REPLY = { role: "model", parts: [{ text: "Hello" }] };
const RESULT = `${JSON.stringify({ result: REPLY })}\n`;
let stop;
let onLine;

// Answers like the server: the text grows with every part, then the request ends
const answerWith = (...parts) =>
  axios.mockImplementation(async (request) => {
    let text = "";
    for (const part of parts) {
      text += part;
      request.onDownloadProgress({ event: { target: { responseText: text } } });
    }
    return { data: request.transformResponse(text) };
  });
const ask = () => askAssistant({ question: "Hi" }, { signal: stop.signal, onLine });

beforeEach(() => {
  stop = new AbortController();
  onLine = vi.fn();
});
afterEach(() => vi.clearAllMocks());

test("every new line is given once, also one that arrives in two parts, and the keep-alive lines are not", async () => {
  answerWith('{"text":"Hel"}\n{"te', 'xt":"lo"}\n\n', '\n{"contents":[]}\n', RESULT);
  expect(await ask()).toEqual(REPLY);
  expect(onLine.mock.calls.map(([line]) => line)).toEqual([{ text: "Hel" }, { text: "lo" }, { contents: [] }]);
  expect(axios.mock.calls[0][0]).toMatchObject({ method: "post", data: { question: "Hi" }, signal: stop.signal });
  expect(axios.mock.calls[0][0].url).toMatch(/\/assistant\/questions$/);
});

test("text that no progress event showed is still given", async () => {
  axios.mockImplementation(async (request) => ({ data: request.transformResponse(`{"text":"Hello"}\n${RESULT}`) }));
  await ask();
  expect(onLine).toHaveBeenCalledWith({ text: "Hello" });
});

test("an error in the last line is an error with that text, and the text before it was shown", async () => {
  answerWith('{"text":"Hel"}\n', '{"error":"Out of quota"}\n');
  await expect(ask()).rejects.toThrow("Out of quota");
  expect(onLine).toHaveBeenCalledOnce();
});

test("an answer that is cut off is never a success", async () => {
  answerWith('{"text":"Hel"}\n');
  await expect(ask()).rejects.toThrow("unavailable right now");
});

test("after a reset nothing of the old answer is given", async () => {
  stop.abort();
  answerWith('{"text":"Hello"}\n', RESULT);
  await ask();
  expect(onLine).not.toHaveBeenCalled();
});
