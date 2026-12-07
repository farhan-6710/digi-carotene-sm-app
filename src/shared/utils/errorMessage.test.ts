import { describe, expect, test } from "bun:test";

import { errorMessage } from "@/shared/utils/errorMessage";

describe("errorMessage", () => {
  test("uses the Error message, else the fallback", () => {
    expect(errorMessage(new Error("Boom"), "Fallback")).toBe("Boom");
    expect(errorMessage("text", "Fallback")).toBe("Fallback");
  });
});
