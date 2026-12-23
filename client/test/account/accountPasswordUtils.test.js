import { describe, expect, test } from "vitest";

import { ACCOUNT_PASSWORD_MIN_LENGTH } from "@/constants/account/accountPassword";
import { validateNewPassword } from "@/utils/account/accountPasswordUtils";

describe("validateNewPassword", () => {
  const ok = "x".repeat(ACCOUNT_PASSWORD_MIN_LENGTH);

  test("rejects a short password", () => {
    expect(validateNewPassword("x", "x")).toContain("at least");
  });

  test("rejects a mismatched confirmation", () => {
    expect(validateNewPassword(ok, `${ok}y`)).toBe("Passwords do not match.");
  });

  test("accepts a valid password", () => {
    expect(validateNewPassword(ok, ok)).toBeNull();
  });
});
