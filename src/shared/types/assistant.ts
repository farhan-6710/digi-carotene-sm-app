/** Gemini generateContent shapes. Model turns are sent back exactly as received so thought signatures survive. */
export type AssistantPart = {
  text?: string;
  thought?: boolean;
  thoughtSignature?: string;
  functionCall?: { id?: string; name: string; args?: Record<string, unknown> };
  functionResponse?: {
    id?: string;
    name: string;
    response: Record<string, unknown>;
  };
};

export type AssistantContent = {
  role: "user" | "model";
  parts: AssistantPart[];
};

export type AssistantContext = {
  userName: string;
  today: string;
  currentPath: string;
  adAccountId: string;
  organicAccountId: string;
  campaignId: string;
  adsetId: string;
  adId: string;
  postId: string;
};

/** One server-sent event of a streamed Gemini reply. */
export type GeminiChunk = {
  candidates?: { content?: { parts?: AssistantPart[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
};

export type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

export type AssistantToolArgs = Record<string, unknown>;
export type AssistantToolResult = Record<string, unknown>;
