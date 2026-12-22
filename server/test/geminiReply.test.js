import { describe, expect, test } from "vitest";

import { appendPart, readReply } from "../assistant/geminiReply";

describe("appendPart", () => {
  test("joins consecutive plain text and keeps other parts separate", () => {
    const joined = appendPart([{ text: "Hel" }], { text: "lo" });
    expect(joined).toEqual([{ text: "Hello" }]);
    const withCall = appendPart(joined, { functionCall: { name: "list_campaigns" } });
    expect(withCall).toHaveLength(2);
    expect(appendPart([{ text: "a", thoughtSignature: "s" }], { text: "b" })).toHaveLength(2);
  });
});

describe("readReply", () => {
  test("parses data lines split across chunks", async () => {
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"candidates":[]}\nda'));
        controller.enqueue(encoder.encode('ta: {"error":{"message":"x"}}\n'));
        controller.close();
      },
    });
    const chunks = [];
    for await (const chunk of readReply(body)) chunks.push(chunk);
    expect(chunks).toEqual([{ candidates: [] }, { error: { message: "x" } }]);
  });

  test("a letter that is cut in two, and a last line without an end, arrive whole", async () => {
    const bytes = new TextEncoder().encode('data: {"a":"₹9"}\r\n\r\ndata: {"b":1}');
    const body = new ReadableStream({
      start(controller) {
        for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      },
    });
    const chunks = [];
    for await (const chunk of readReply(body)) chunks.push(chunk);
    expect(chunks).toEqual([{ a: "₹9" }, { b: 1 }]);
  });
});
