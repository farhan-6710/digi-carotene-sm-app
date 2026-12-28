import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { decryptText, encryptText } from "../lib/secretText";

const TEXT = "EAAB-secret ✓";
const OWN = "6f1c1d5e-0000-4000-8000-0000000000f0";
const OTHER = "6f1c1d5e-0000-4000-8000-0000000000f1";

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
  expect(decryptText(encryptText(TEXT, OWN), OWN)).toBe(TEXT);
});

test("the stored text shows nothing, and is different every time", () => {
  const [first, second] = [encryptText(TEXT, OWN), encryptText(TEXT, OWN)];
  expect(first).not.toBe(second);
  expect(Buffer.from(first, "base64").toString()).not.toContain("EAAB");
});

test("a text that was changed in any place is refused", () => {
  const bytes = Buffer.from(encryptText(TEXT, OWN), "base64");
  for (let index = 0; index < bytes.length; index += 1) {
    const changed = Buffer.from(bytes.map((byte, place) => (place === index ? byte ^ 1 : byte)));
    expect(decryptText(changed.toString("base64"), OWN)).toBe(null);
  }
  for (const broken of ["", "short", bytes.subarray(0, 20).toString("base64")]) expect(decryptText(broken, OWN)).toBe(null);
});

test("only the organisation it belongs to can read it", () => {
  const encrypted = encryptText(TEXT, OWN);
  expect(decryptText(encrypted, OTHER)).toBe(null);
  expect(decryptText(encrypted, OWN)).toBe(TEXT);
});

test("another secret can't read it", () => {
  const encrypted = encryptText(TEXT, OWN);
  vi.stubEnv("ORGANISATION_KEYS_SECRET", "f0".repeat(32));
  expect(decryptText(encrypted, OWN)).toBe(null);
});

test.each([[undefined], [""], ["0f".repeat(31)], ["zz".repeat(32)]])("with the secret %s both fail and name it", (secret) => {
  const encrypted = encryptText(TEXT, OWN);
  vi.stubEnv("ORGANISATION_KEYS_SECRET", secret);
  expect(() => encryptText(TEXT, OWN)).toThrow("ORGANISATION_KEYS_SECRET");
  expect(() => decryptText(encrypted, OWN)).toThrow("ORGANISATION_KEYS_SECRET");
});
