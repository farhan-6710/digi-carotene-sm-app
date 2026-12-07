import type { AssistantStatus } from "@/features/growth-and-analytics/assistant/types/components";

export const STATUS_LABEL: Record<AssistantStatus, string> = {
  idle: "Online",
  thinking: "Analysing…",
  streaming: "Typing…",
};
