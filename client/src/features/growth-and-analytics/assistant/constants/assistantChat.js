import { BRAND } from "@/shared/constants/brand";

/** Model ↔ tool round trips allowed for one question. */
export const MAX_STEPS = 8;
/** Contents kept when sending history back to the model. */
export const MAX_HISTORY = 30;
export const NO_ANSWER = "I couldn't find an answer to that. Try asking another way.";
export const READY_TOAST = `${BRAND.assistant.name} is ready with a reply`;
export const WAITING_TOAST = `${BRAND.assistant.name} is waiting for you to open the chat`;

export const ASSISTANT_MAX_QUESTION_LENGTH = 2_000;
