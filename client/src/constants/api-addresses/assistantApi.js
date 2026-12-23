import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// The address of Pulse, the assistant in Growth
export const ASSISTANT_API = {
  ASK_ASSISTANT: { url: `${BASE}/assistant/questions`, type: REQUEST_TYPE.POST },
};
