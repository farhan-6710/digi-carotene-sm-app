import { vi } from "vitest";

import { io } from "../lib/socket";

// Catches the live messages instead of sending them. Returns a function that gives the [organisation id, message] of
// each one since it was last asked. It waits a moment, because no request waits for its live message
export function catchMessages() {
  let sent = [];
  vi.spyOn(io, "to").mockImplementation((room) => ({ emit: (...message) => sent.push([room, ...message]) }));
  return async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    const messages = sent;
    sent = [];
    return messages;
  };
}
