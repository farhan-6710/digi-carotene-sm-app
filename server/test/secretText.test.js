import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { decryptText, encryptText } from "../lib/secretText";

const TEXT = "EAAB-secret ✓";

beforeEach(() => {
  vi.stubEnv("ORGANISATION_KEYS_SECRET", "0f".repeat(32));
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(console.error.mock.calls)).not.toContain("EAAB");
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("a text comes back the same", () => {
  expect(decryptText(encryptText(TEXT))).toBe(TEXT);
});

test("the stored text shows nothing, and is different every time", () => {
  const [first, second] = [encryptText(TEXT), encryptText(TEXT)];
  expect(first).not.toBe(second);
  expect(Buffer.from(first, "base64").toString()).not.toContain("EAAB");
});

test("a text that was changed in any place is refused", () => {
  const bytes = Buffer.from(encryptText(TEXT), "base64");
  for (let index = 0; index < bytes.length; index += 1) {
    const changed = Buffer.from(bytes.map((byte, place) => (place === index ? byte ^ 1 : byte)));
    expect(decryptText(changed.toString("base64"))).toBe(null);
  }
  for (const broken of ["", "short", bytes.subarray(0, 20).toString("base64")]) expect(decryptText(broken)).toBe(null);
});

test("another secret can't read it", () => {
  const encrypted = encryptText(TEXT);
  vi.stubEnv("ORGANISATION_KEYS_SECRET", "f0".repeat(32));
  expect(decryptText(encrypted)).toBe(null);
});

test.each([[undefined], [""], ["0f".repeat(31)], ["zz".repeat(32)]])("with the secret %s both fail and name it", (secret) => {
  const encrypted = encryptText(TEXT);
  vi.stubEnv("ORGANISATION_KEYS_SECRET", secret);
  expect(() => encryptText(TEXT)).toThrow("ORGANISATION_KEYS_SECRET");
  expect(() => decryptText(encrypted)).toThrow("ORGANISATION_KEYS_SECRET");
});
