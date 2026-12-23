import { expect, test } from "vitest";

import { getSignInWays } from "@/utils/account/signInWays";

const userWith = (providers, user_metadata = {}) => ({
  identities: providers.map((provider) => ({ provider })),
  user_metadata,
});

test("someone with only Google needs no password", () => {
  const signIn = getSignInWays(userWith(["google"]));
  expect(signIn.ways).toBe("Google");
  expect(signIn.help).toContain("do not need a password");
  expect(signIn.buttonLabel).toBe("Set a password");
});

test("someone with Google who set a password can use both", () => {
  const signIn = getSignInWays(userWith(["google"], { password_set: true }));
  expect(signIn.ways).toBe("Google, or email and password");
  expect(signIn.buttonLabel).toBe("Change password");
});

test("an email login without a known password is never told that one is set", () => {
  const signIn = getSignInWays(userWith(["email"]));
  expect(signIn.help).toContain("invite");
  expect(signIn.buttonLabel).toBe("Set a new password");
});

test("a password that was set here can be changed", () => {
  const signIn = getSignInWays(userWith(["email"], { password_set: true }));
  expect(signIn.ways).toBe("Email and password");
  expect(signIn.buttonLabel).toBe("Change password");
});
