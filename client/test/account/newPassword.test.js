import { describe, expect, test } from "vitest";

import { MIN_AUTH_PASSWORD_LENGTH } from "@/constants/auth/auth";
import { validateNewPassword } from "@/utils/account/newPassword";

describe("validateNewPassword", () => {
  const ok = "x".repeat(MIN_AUTH_PASSWORD_LENGTH);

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
