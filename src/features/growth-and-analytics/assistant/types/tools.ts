import type { useAssistantState } from "@/features/growth-and-analytics/assistant/hooks/useAssistantState";
import type {
  AssistantContent,
  AssistantContext,
  AssistantToolArgs,
  AssistantToolResult,
} from "@/shared/types/assistant";

export type AssistantToolContext = { basePath: string };

/** One Pulse tool: runs in the browser with the signed-in user's session. */
export type AssistantTool = (
  _userId: string,
  args: AssistantToolArgs,
  ctx: AssistantToolContext,
) => Promise<AssistantToolResult>;

export type AssistantStepsInput = {
  /** Mutable holder: the latest contents survive a thrown error. */
  turn: { contents: AssistantContent[] };
  context: AssistantContext;
  showText: (piece: string) => void;
  onToolCalls: () => void;
  userId: string;
  basePath: string;
};

export type AssistantState = ReturnType<typeof useAssistantState>;

export type AssistantAskOptions = {
  state: AssistantState;
  user: { id: string } | null;
  basePath: string;
  /** Built when the question is sent, so `today` and the path are current. */
  getContext: () => AssistantContext;
};
