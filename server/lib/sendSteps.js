import { toErrorAnswer } from "./handleErrors";

// The host closes a reply that stays silent for too long, so an empty line goes out now and then
const KEEP_OPEN_MS = 15_000;

// Answers a request that takes minutes with one JSON line per step: { completed, total, label }.
// The last line is { result } or { error }. When the user closes the reply, `signal` tells `work` to stop.
// Pulse sends lines of its own with `send`
export async function sendSteps(res, work) {
  const closing = new AbortController();
  const { signal } = closing;
  res.on("close", () => closing.abort());

  const sendLine = (text) => {
    if (!signal.aborted) res.write(`${text}\n`);
  };
  const send = (line) => sendLine(JSON.stringify(line));
  res.type("application/x-ndjson");
  res.flushHeaders();
  const keepOpen = setInterval(() => sendLine(""), KEEP_OPEN_MS);

  try {
    const onStep = (completed, total, label) => send({ completed, total, label });
    const result = await work({ signal, onStep, send });
    send({ result });
  } catch (error) {
    // Nobody reads the reply of a cancelled request
    if (error.name !== "AbortError") {
      const [, text] = toErrorAnswer(error);
      send({ error: text });
    }
  } finally {
    clearInterval(keepOpen);
    res.end();
  }
}
