import { BRAND } from "@/constants/shared/brand";

// How much of a chat goes along with a new question. The server takes at most 30 entries and 1 MB
export const MAX_HISTORY = 30;
export const MAX_HISTORY_BYTES = 800_000;
export const ASSISTANT_MAX_QUESTION_LENGTH = 2_000;

export const NO_ANSWER = "I couldn't find an answer to that. Try asking another way.";
export const READY_TOAST = `${BRAND.assistant.name} is ready with a reply`;
export const WAITING_TOAST = `${BRAND.assistant.name} is waiting for you to open the chat`;

export const STATUS_TEXT = {
  thinking: "Looking at the numbers…",
  streaming: "Writing the answer…",
};

export const ASSISTANT_NAME = BRAND.assistant.name;
export const ASSISTANT_SHORTCUT_KEY = "j";
