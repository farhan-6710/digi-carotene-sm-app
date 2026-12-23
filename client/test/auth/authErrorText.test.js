import { describe, expect, test } from "vitest";

import { authErrorText } from "@/utils/auth/authErrorText";

describe("authErrorText", () => {
  test.each([
    ["Invalid login credentials", /password is wrong/],
    ["Email not confirmed", /Open the link in our email/],
    ["User already registered", /already has an account/],
    ["email rate limit exceeded", /Too many tries/],
    ["For security purposes, you can only request this after 42 seconds.", /Too many tries/],
    ["Password is known to be weak and easy to guess, please choose a different one.", /longer one/],
    ["New password should be different from the old password.", /old password/],
    ['Email address "a@b" is invalid', /not valid/],
    ["Invalid Refresh Token: Already Used", /link is too old/],
  ])("says in plain words: %s", (message, expected) => {
    expect(authErrorText(message)).toMatch(expected);
  });

  test("keeps a message that is already written for people", () => {
    const message = "Password must be at least 6 characters.";
    expect(authErrorText(message)).toBe(message);
  });
});
