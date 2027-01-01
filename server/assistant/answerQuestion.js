import { providerError } from "../lib/providerError";
import { askGemini } from "./askGemini";
import { runTool } from "./tools";

// How often Gemini may ask for data before it must answer
const MAX_STEPS = 8;

// Answers one question. Gemini may first ask for data: we run those tools as the signed-in user and send it the
// result. `send` gets { text } for each piece of the answer, and { contents } after each step with tools, so the
// browser keeps those steps when a later one fails. Returns Gemini's last reply
export async function answerQuestion({ key, replaceHelp, caller, instructions, contents }, { signal, send }) {
  let chat = contents;
  for (let step = 0; step < MAX_STEPS; step += 1) {
    const onText = (text) => send({ text });
    const reply = await askGemini({ key, replaceHelp, instructions, contents: chat, signal, onText });
    const calls = reply.parts.filter((part) => part.functionCall);
    if (!calls.length) return reply;

    const answers = await Promise.all(
      calls.map(async ({ functionCall: { id, name, args } }) => ({
        functionResponse: { id, name, response: await runTool(caller, name, args) },
      })),
    );
    const newContents = [reply, { role: "user", parts: answers }];
    send({ contents: newContents });
    chat = [...chat, ...newContents];
  }
  throw providerError("That took too many steps. Try a more specific question.");
}
