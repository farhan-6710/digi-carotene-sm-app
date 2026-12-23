import { LineChart, Target, TrendingDown, Wallet } from "lucide-react";

import { BRAND } from "@/constants/shared/brand";

// How much of a chat goes along with a new question. The server takes at most 30 entries and 1 MB
export const MAX_HISTORY = 30;
export const MAX_HISTORY_BYTES = 800_000;
export const ASSISTANT_MAX_QUESTION_LENGTH = 2_000;

export const NO_ANSWER = "I couldn't find an answer to that. Try asking another way.";
export const READY_TOAST = `${BRAND.assistant.name} is ready with a reply`;
export const WAITING_TOAST = `${BRAND.assistant.name} is waiting for you to open the chat`;

export const STATUS_LABEL = {
  idle: "Online",
  thinking: "Analysing…",
  streaming: "Typing…",
};

export const FOLLOW_DISTANCE_PX = 160;

export const BUBBLE =
  "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs";

// Starter questions on the empty assistant panel
export const ASSISTANT_SUGGESTIONS = [
  { label: "What is going wrong on this campaign?", icon: TrendingDown },
  { label: "Where can we cut spend without killing results?", icon: Wallet },
  { label: "How do we compare to the Learning benchmark?", icon: Target },
  { label: "Which ad set or ad is wasting budget?", icon: LineChart },
];

export const ASSISTANT_NAME = BRAND.assistant.name;
export const ASSISTANT_SHORTCUT_KEY = "j";
