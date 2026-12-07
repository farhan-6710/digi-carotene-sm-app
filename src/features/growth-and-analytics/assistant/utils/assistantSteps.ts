import { MAX_STEPS } from "@/features/growth-and-analytics/assistant/constants/assistantChat";
import type { AssistantStepsInput } from "@/features/growth-and-analytics/assistant/types/tools";
import { runAssistantTool } from "@/features/growth-and-analytics/assistant/utils/assistantTools";
import { streamAssistantTurn } from "@/services/growth/assistantService";
import type { AssistantPart } from "@/shared/types/assistant";

/**
 * Streams model turns and runs the tools it asks for, up to MAX_STEPS.
 * `turn.contents` is updated after every step so the caller keeps partial history on errors.
 * Returns true when the model answered without asking for more tools.
 */
export async function runAssistantSteps({
  turn,
  context,
  showText,
  onToolCalls,
  userId,
  basePath,
}: AssistantStepsInput): Promise<boolean> {
  for (let step = 0; step < MAX_STEPS; step += 1) {
    const reply = await streamAssistantTurn(turn.contents, context, showText);
    turn.contents = [...turn.contents, reply];
    const calls = reply.parts.filter((part) => part.functionCall);
    if (!calls.length) return true;
    onToolCalls();
    const responses: AssistantPart[] = await Promise.all(
      calls.map(async ({ functionCall }) => ({
        functionResponse: {
          id: functionCall?.id,
          name: functionCall?.name ?? "",
          response: await runAssistantTool(
            userId,
            functionCall?.name ?? "",
            functionCall?.args,
            basePath,
          ),
        },
      })),
    );
    turn.contents = [...turn.contents, { role: "user", parts: responses }];
  }
  return false;
}
