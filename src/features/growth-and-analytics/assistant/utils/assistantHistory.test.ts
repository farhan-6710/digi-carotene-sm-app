import { describe, expect, test } from "bun:test";

import { trimHistory } from "@/features/growth-and-analytics/assistant/utils/assistantHistory";
import type { AssistantContent } from "@/shared/types/assistant";

const user = (text: string): AssistantContent => ({ role: "user", parts: [{ text }] });
const model = (text: string): AssistantContent => ({ role: "model", parts: [{ text }] });

describe("trimHistory", () => {
  test("keeps short histories as they are", () => {
    const history = [user("a"), model("b")];
    expect(trimHistory(history)).toBe(history);
  });

  test("cuts to the first user text message inside the last 30", () => {
    const history = Array.from({ length: 40 }, (_, index) => (index % 2 === 0 ? user(`u${index}`) : model(`m${index}`)));
    const trimmed = trimHistory(history);
    expect(trimmed.length).toBeLessThanOrEqual(30);
    expect(trimmed[0].role).toBe("user");
    expect(trimmed.at(-1)).toBe(history.at(-1));
  });
});
