import { ORGANIC_TOOL_DECLARATIONS } from "./assistantOrganicTools.ts";
import { PAID_TOOL_DECLARATIONS } from "./assistantPaidTools.ts";

/**
 * Tool declarations sent to Gemini. The browser runs them
 * (src/features/growth-and-analytics/assistant/utils/assistantTools.ts) with the
 * signed-in user's own Supabase session, so RLS still applies. Keep names in sync.
 */
export const ASSISTANT_TOOLS = [
  { functionDeclarations: [...PAID_TOOL_DECLARATIONS, ...ORGANIC_TOOL_DECLARATIONS] },
];
