import { describe, expect, test } from "vitest";

import { isOwnAddress } from "../lib/clientOrigins";

describe("isOwnAddress", () => {
  test("accepts the pages of every address in CLIENT_ORIGIN", () => {
    expect(isOwnAddress("http://localhost:5173/auth?form-type=login")).toBe(true);
    expect(isOwnAddress("https://digicarotene.in")).toBe(true);
  });

  test("refuses other sites, look-alikes and a missing address", () => {
    expect(isOwnAddress("https://example.com/auth")).toBe(false);
    expect(isOwnAddress("https://digicarotene.in.example.com/auth")).toBe(false);
    expect(isOwnAddress("https://digicarotene.in@example.com")).toBe(false);
    expect(isOwnAddress(undefined)).toBe(false);
  });
});
