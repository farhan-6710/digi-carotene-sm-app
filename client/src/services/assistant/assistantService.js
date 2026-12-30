import axios from "axios";

import { API_URL } from "@/constants/API";
import { readLastLine } from "@/utils/results/shared/syncSteps";

const UNAVAILABLE = "The assistant is unavailable right now. Try again in a moment.";

// Ask Pulse a question. The server answers with a line for each piece of text and for each step with data, and
// `onLine` gets every new one. The last line is Pulse's whole reply for the history, or an error. `signal` stops it
export async function askAssistant(data, { signal, onLine }) {
  let position = 0;
  const readNewLines = (text) => {
    const end = text.lastIndexOf("\n") + 1; // the last line may still be on its way
    const lines = text.slice(position, end).split("\n").filter(Boolean).map((line) => JSON.parse(line));
    position = end;
    if (!signal.aborted) lines.filter((line) => line.text || line.contents).forEach((line) => onLine(line));
  };

  const res = await axios({
    url: API_URL.ASK_ASSISTANT.url,
    method: API_URL.ASK_ASSISTANT.type,
    data,
    signal,
    responseType: "text",
    onDownloadProgress: ({ event }) => readNewLines(event.target.responseText),
    transformResponse: (text) => {
      readNewLines(text ?? "");
      return readLastLine(text);
    },
  });
  if (!res.data?.result) throw new Error(res.data?.error ?? UNAVAILABLE);
  return res.data.result;
}
