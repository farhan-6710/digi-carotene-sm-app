import { LineChart, Target, TrendingDown, Wallet } from "lucide-react";

import { BRAND } from "@/constants/shared/brand";

/** Starter questions on the empty assistant panel. */
export const ASSISTANT_SUGGESTIONS = [
  { label: "What is going wrong on this campaign?", icon: TrendingDown },
  { label: "Where can we cut spend without killing results?", icon: Wallet },
  { label: "How do we compare to the Learning benchmark?", icon: Target },
  { label: "Which ad set or ad is wasting budget?", icon: LineChart },
];

/** Also sent to the assistant edge function in the request context. */
export const ASSISTANT_NAME = BRAND.assistant.name;
export const ASSISTANT_SHORTCUT_KEY = "j";
