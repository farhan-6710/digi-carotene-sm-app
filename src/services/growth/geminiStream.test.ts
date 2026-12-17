import { describe, expect, test } from "bun:test";

import { appendPart, readEvents } from "@/services/growth/geminiStream";

describe("appendPart", () => {
  test("joins consecutive plain text and keeps other parts separate", () => {
    const joined = appendPart([{ text: "Hel" }], { text: "lo" });
    expect(joined).toEqual([{ text: "Hello" }]);
    const withCall = appendPart(joined, { functionCall: { name: "list_campaigns" } });
    expect(withCall).toHaveLength(2);
    expect(appendPart([{ text: "a", thoughtSignature: "s" }], { text: "b" })).toHaveLength(2);
  });
});

describe("readEvents", () => {
  test("parses data lines split across chunks", async () => {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"candidates":[]}\nda'));
        controller.enqueue(encoder.encode('ta: {"error":{"message":"x"}}\n'));
        controller.close();
      },
    });
    const chunks = [];
    for await (const chunk of readEvents(body)) chunks.push(chunk);
    expect(chunks).toEqual([{ candidates: [] }, { error: { message: "x" } }]);
  });
});
